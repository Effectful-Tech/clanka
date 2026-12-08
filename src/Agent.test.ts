import { assert, describe, it } from "@effect/vitest"
import * as NodeServices from "@effect/platform-node/NodeServices"
import * as FileSystem from "effect/FileSystem"
import * as FetchHttpClient from "effect/http/FetchHttpClient"
import * as Deferred from "effect/Deferred"
import * as Effect from "effect/Effect"
import * as Duration from "effect/Duration"
import * as Exit from "effect/Exit"
import * as Layer from "effect/Layer"
import * as MutableRef from "effect/MutableRef"
import * as Option from "effect/Option"
import * as Schema from "effect/Schema"
import * as Stream from "effect/Stream"
import * as AiError from "effect/ai/AiError"
import * as LanguageModel from "effect/ai/LanguageModel"
import * as Model from "effect/ai/Model"
import * as Prompt from "effect/ai/Prompt"
import type * as Response from "effect/ai/Response"
import * as ResponseIdTracker from "effect/ai/ResponseIdTracker"
import * as Agent from "./Agent.ts"
import * as AgentExecutor from "./AgentExecutor.ts"
import { agentTasksUnavailable } from "./AgentTools.ts"
import * as AgentOutput from "./AgentOutput.ts"
import * as OutputFormatter from "./OutputFormatter.ts"
import { stripVTControlCharacters } from "node:util"
import * as Compaction from "./Compaction.ts"

const capabilities = new AgentExecutor.Capabilities({
  toolsDts: "",
  environment: new AgentExecutor.ExecutionEnvironment({
    cwd: "/",
    baseline: [],
    seen: [],
  }),
  instructions: Option.none(),
  tools: [],
  skills: [],
})

const makeExecutor = (
  execute: AgentExecutor.AgentExecutor["Service"]["execute"] = () =>
    Stream.empty,
) =>
  AgentExecutor.AgentExecutor.of({
    capabilities: Effect.succeed(capabilities),
    execute,
    executeUnsafe: () => Effect.die("executeUnsafe not implemented"),
  })

const runAgent = (options: {
  readonly conversationMode?: boolean | undefined
  readonly executor?: AgentExecutor.AgentExecutor["Service"] | undefined
  readonly streamText: Parameters<typeof LanguageModel.make>[0]["streamText"]
}) =>
  Effect.scoped(
    Effect.gen(function* () {
      const languageModel = yield* LanguageModel.make({
        generateText: () => Effect.succeed([]),
        streamText: options.streamText,
      })
      const modelLayer = Layer.mergeAll(
        Layer.succeed(LanguageModel.LanguageModel, languageModel),
        Layer.succeed(Model.ProviderName, "test-provider"),
        Layer.succeed(Model.ModelName, "test-model"),
      )
      const agent = yield* Agent.make.pipe(
        Effect.provideService(
          AgentExecutor.AgentExecutor,
          options.executor ?? makeExecutor(),
        ),
      )

      return yield* agent.send({ prompt: "hello" }).pipe(
        Effect.flatMap((stream) =>
          stream.pipe(
            Stream.runDrain,
            Effect.as(""),
            Effect.catchTag("AgentFinished", (finished) =>
              Effect.succeed(finished.summary),
            ),
          ),
        ),
        Effect.provide(
          Layer.mergeAll(
            modelLayer,
            Agent.ConversationMode.layer(options.conversationMode ?? false),
            Agent.layerSubagentModel(modelLayer),
          ),
        ),
      )
    }),
  )

describe("Agent", () => {
  it.effect("ConversationMode defaults to false", () =>
    Effect.gen(function* () {
      assert.strictEqual(yield* Agent.ConversationMode, false)
    }),
  )

  it.effect(
    "finishes with the assistant response when conversation mode is enabled",
    () =>
      runAgent({
        conversationMode: true,
        streamText: () =>
          Stream.fromIterable([
            { type: "text-start", id: "1" },
            { type: "text-delta", id: "1", delta: "Hello from the assistant" },
            { type: "text-end", id: "1" },
          ]),
      }).pipe(
        Effect.map((summary) => {
          assert.strictEqual(summary, "Hello from the assistant")
        }),
      ),
  )

  it.effect(
    "still finishes when taskComplete is called in conversation mode",
    () =>
      runAgent({
        conversationMode: true,
        executor: makeExecutor(({ onTaskComplete }) =>
          Stream.fromEffect(
            onTaskComplete("done from taskComplete").pipe(
              Effect.as(""),
              Effect.orDie,
            ),
          ),
        ),
        streamText: () =>
          Stream.fromIterable([
            {
              type: "tool-call",
              id: "call-1",
              name: "execute",
              params: {
                script: 'await taskComplete("done from taskComplete")',
              },
            },
          ]),
      }).pipe(
        Effect.map((summary) => {
          assert.strictEqual(summary, "done from taskComplete")
        }),
      ),
  )

  it.effect("gives a sub-agent its own model instance", () =>
    Effect.gen(function* () {
      // Which model instance served each call, by the agent that made it.
      const calls: Array<{
        readonly child: boolean
        readonly instance: number
      }> = []
      let instances = 0
      const modelLayer = Layer.mergeAll(
        Layer.effect(
          LanguageModel.LanguageModel,
          Effect.suspend(() => {
            const instance = ++instances
            return LanguageModel.make({
              generateText: () => Effect.succeed([]),
              streamText: ({ prompt }) => {
                const child = JSON.stringify(prompt).includes("TASK-CHILD")
                const index = calls.push({ child, instance }) - 1
                return Stream.make(
                  toolCall(`call-${index}`, child || index > 0 ? "done" : ""),
                )
              },
            })
          }),
        ),
        Layer.succeed(Model.ProviderName, "test-provider"),
        Layer.succeed(Model.ModelName, "test-model"),
      )
      // The root delegates once in the foreground, then every agent finishes.
      const executor = makeExecutor(
        ({ script, environment, agentTasks, onTaskComplete }) =>
          Stream.fromEffect(
            (script === "done"
              ? onTaskComplete("done")
              : agentTasks.subagent({
                  description: "Handle child request",
                  id: "subagent_1",
                  prompt: "TASK-CHILD",
                  background: false,
                  environment: new AgentExecutor.EnvironmentUpdate({
                    environment,
                    update: Option.none(),
                  }),
                })
            ).pipe(Effect.as(""), Effect.orDie),
          ),
      )
      const agent = yield* Agent.make.pipe(
        Effect.provideService(AgentExecutor.AgentExecutor, executor),
      )
      const exit = yield* agent.send({ prompt: "hello" }).pipe(
        Effect.flatMap(Stream.runDrain),
        Effect.catchTag("AgentFinished", () => Effect.void),
        Effect.provide(
          Layer.mergeAll(
            modelLayer,
            Agent.ConversationMode.layer(false),
            Agent.layerSubagentModel(modelLayer),
          ),
        ),
        Effect.exit,
      )
      assert.deepStrictEqual(exit, Exit.void)
      const root = calls.filter((call) => !call.child)
      const child = calls.filter((call) => call.child)
      assert.lengthOf(root, 2)
      assert.lengthOf(child, 1)
      assert.notStrictEqual(child[0]!.instance, root[0]!.instance)
    }).pipe(Effect.scoped),
  )
})

// =============================================================================
// Compaction acceptance tests
//
// These drive the real Agent loop with a scripted LanguageModel. Every
// model call is recorded so tests can assert on exactly what the model
// was sent. The summarizer call is recognised by having no tools.
// =============================================================================

interface RecordedCall {
  readonly method: "generateText" | "streamText"
  readonly prompt: Prompt.Prompt
  readonly isSummarizer: boolean
}

type ScriptedResponse = (
  call: RecordedCall,
  index: number,
) => Stream.Stream<Response.StreamPartEncoded, AiError.AiError>

const runAgentCollect = (options: {
  readonly conversationMode?: boolean | undefined
  readonly executor?: AgentExecutor.AgentExecutor["Service"] | undefined
  readonly history?: Prompt.Prompt | undefined
  readonly compaction?: Partial<Compaction.CompactionConfigService> | undefined
  readonly prompt?: string | undefined
  readonly turnTimeout?: Duration.Duration | undefined
  readonly maxRetries?: number | undefined
  readonly respond: ScriptedResponse
}) =>
  Effect.scoped(
    Effect.gen(function* () {
      const calls: Array<RecordedCall> = []
      const outputs: Array<AgentOutput.Output> = []

      const languageModel = yield* LanguageModel.make({
        generateText: (providerOptions) => {
          const call: RecordedCall = {
            method: "generateText",
            prompt: providerOptions.prompt,
            isSummarizer: providerOptions.tools.length === 0,
          }
          const index = calls.push(call) - 1
          return options.respond(call, index).pipe(
            Stream.runCollect,
            Effect.map((parts): Array<Response.PartEncoded> => {
              const text = parts
                .flatMap((part) =>
                  part.type === "text-delta" ? [part.delta] : [],
                )
                .join("")
              return [
                { type: "text", text },
                ...parts.filter((part) => part.type === "finish"),
              ]
            }),
          )
        },
        streamText: (providerOptions) => {
          const call: RecordedCall = {
            method: "streamText",
            prompt: providerOptions.prompt,
            isSummarizer: providerOptions.tools.length === 0,
          }
          const index = calls.push(call) - 1
          return options.respond(call, index)
        },
      })
      const modelLayer = Layer.mergeAll(
        Layer.succeed(LanguageModel.LanguageModel, languageModel),
        Layer.succeed(Model.ProviderName, "test-provider"),
        Layer.succeed(Model.ModelName, "test-model"),
      )
      const agent = yield* Agent.make.pipe(
        Effect.provideService(
          AgentExecutor.AgentExecutor,
          options.executor ?? makeExecutor(),
        ),
      )
      if (options.history) {
        MutableRef.set(agent.history, options.history)
      }

      const exit = yield* agent
        .send({ prompt: options.prompt ?? "hello" })
        .pipe(
          Effect.flatMap((stream) =>
            stream.pipe(
              Stream.runForEach((output) =>
                Effect.sync(() => {
                  outputs.push(output)
                }),
              ),
              Effect.as(""),
              Effect.catchTag("AgentFinished", (finished) =>
                Effect.succeed(finished.summary),
              ),
            ),
          ),
          Effect.provide(
            Layer.mergeAll(
              modelLayer,
              Agent.ConversationMode.layer(options.conversationMode ?? true),
              Agent.layerSubagentModel(modelLayer),
              Compaction.CompactionConfig.layer(options.compaction ?? {}),
              Layer.succeed(
                Agent.TurnTimeout,
                options.turnTimeout ?? Duration.minutes(5),
              ),
              options.maxRetries === undefined
                ? Layer.empty
                : Agent.MaxRetries.layer(options.maxRetries),
            ),
          ),
          Effect.exit,
        )

      return { exit, calls, outputs, history: agent.history.current }
    }),
  )

// --- fixtures ----------------------------------------------------------------

const filler = (word: string, n: number) =>
  (word + " ").repeat(Math.ceil(n / (word.length + 1))).slice(0, n)

const user = (text: string) =>
  Prompt.makeMessage("user", {
    content: [Prompt.makePart("text", { text })],
  })

const assistantCall = (id: string, script: string) =>
  Prompt.makeMessage("assistant", {
    content: [
      Prompt.makePart("tool-call", {
        id,
        name: "execute",
        params: { script },
        providerExecuted: false,
      }),
    ],
  })

const toolResult = (id: string, result: string) =>
  Prompt.makeMessage("tool", {
    content: [
      Prompt.makePart("tool-result", {
        id,
        name: "execute",
        isFailure: false,
        result,
        providerExecuted: false,
      }),
    ],
  })

/**
 * A history with two prior execute turns whose results carry unique
 * sentinels, so tests can check what survived compaction. Each result is
 * about 30k chars (~7.5k tokens), so the whole thing is ~15k tokens.
 */
const fatHistory = Prompt.fromMessages([
  user("Investigate the failing build"),
  assistantCall("call-1", "await readFile({ path: 'big1.log' })"),
  toolResult("call-1", "SENTINEL-ONE " + filler("first", 30_000)),
  assistantCall("call-2", "await readFile({ path: 'big2.log' })"),
  toolResult("call-2", "SENTINEL-TWO " + filler("second", 30_000)),
])

const toolCall = (id: string, script: string): Response.StreamPartEncoded => ({
  type: "tool-call",
  id,
  name: "execute",
  params: { script },
})

const finish = (
  contextTokens: number,
  reason: Response.FinishReason = "tool-calls",
  cache: {
    readonly read?: number | undefined
    readonly write?: number | undefined
  } = {},
): Response.StreamPartEncoded => ({
  type: "finish",
  reason,
  usage: {
    inputTokens: {
      total: contextTokens,
      cacheRead: cache.read,
      cacheWrite: cache.write,
    },
    outputTokens: { total: 10 },
  },
})

const text = (content: string): Array<Response.StreamPartEncoded> => [
  { type: "text-start", id: "t" },
  { type: "text-delta", id: "t", delta: content },
  { type: "text-end", id: "t" },
]

const contextLengthError = AiError.make({
  module: "OpenAiLanguageModel",
  method: "streamText",
  reason: new AiError.InvalidRequestError({
    description:
      "Your input exceeds the context window of this model. Please adjust your input and try again. (POST https://chatgpt.com/backend-api/codex/responses) [code: context_length_exceeded]",
  }),
})

const providerError = AiError.make({
  module: "OpenAiLanguageModel",
  method: "streamText",
  reason: new AiError.InternalProviderError({
    description: "Server error",
  }),
})

const encodePrompt = Schema.encodeSync(Prompt.Prompt)
const promptJson = (prompt: Prompt.Prompt) =>
  JSON.stringify(encodePrompt(prompt))

const toolResults = (prompt: Prompt.Prompt): Array<Prompt.ToolResultPart> =>
  prompt.content.flatMap((message) =>
    message.role === "tool"
      ? message.content.filter(
          (part): part is Prompt.ToolResultPart => part.type === "tool-result",
        )
      : [],
  )

const parts = (message: Prompt.Message): ReadonlyArray<Prompt.Part> =>
  typeof message.content === "string" ? [] : message.content

const toolCallIds = (prompt: Prompt.Prompt): Array<string> =>
  prompt.content.flatMap((message) =>
    parts(message).flatMap((part) =>
      part.type === "tool-call" || part.type === "tool-result" ? [part.id] : [],
    ),
  )

const outputsOfTag = <Tag extends AgentOutput.Output["_tag"]>(
  outputs: ReadonlyArray<AgentOutput.Output>,
  tag: Tag,
) =>
  outputs.filter(
    (output): output is Extract<AgentOutput.Output, { _tag: Tag }> =>
      output._tag === tag,
  )

const assertSummarizerCall = (call: RecordedCall) => {
  assert.isTrue(call.isSummarizer, "expected the summarizer call (no tools)")
  assert.isFalse(
    call.prompt.content.some((m) => m.role === "tool"),
    "summarizer input must not contain raw tool messages",
  )
}

const assertCompactedShape = (
  prompt: Prompt.Prompt,
  summary: string,
): ReadonlyArray<Prompt.Message> => {
  assert.strictEqual(prompt.content[0]?.role, "system", "system message first")
  const summaryMessage = prompt.content[1]
  assert.strictEqual(
    summaryMessage?.role,
    "user",
    "summary user message second",
  )
  const part = parts(summaryMessage!)[0]
  assert.strictEqual(part?.type, "text")
  assert.strictEqual(
    (part as Prompt.TextPart).text,
    Compaction.wrapSummary(summary),
  )
  assert.strictEqual(
    prompt.content.filter((m) => m.role === "system").length,
    1,
    "exactly one system message",
  )
  return prompt.content.slice(2)
}

const localExecutorLayer = Layer.unwrap(
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const directory = yield* fs.makeTempDirectoryScoped()
    return AgentExecutor.layerLocal({ directory })
  }),
).pipe(Layer.provide(Layer.mergeAll(NodeServices.layer, FetchHttpClient.layer)))

const invalidCompletions = [
  'taskComplete({ output: "done" })',
  "taskComplete()",
  "taskComplete(undefined)",
  "taskComplete(null)",
  "taskComplete(42)",
  "taskComplete(true)",
  'taskComplete(["done"])',
  'taskComplete({ summary: "done" })',
]

it.layer(localExecutorLayer, { excludeTestServices: true })(
  "taskComplete through the real VM executor",
  (it) => {
    for (const summary of ["done", "", "First line\nSecond line"]) {
      it.effect(`finishes with string summary ${JSON.stringify(summary)}`, () =>
        AgentExecutor.AgentExecutor.use((executor) =>
          runAgentCollect({
            conversationMode: false,
            executor,
            respond: (_call, index) =>
              index === 0
                ? Stream.fromIterable([
                    toolCall(
                      "complete",
                      `await taskComplete(${JSON.stringify(summary)})`,
                    ),
                  ])
                : Stream.die("completion must not require another model call"),
          }).pipe(
            Effect.map(({ exit, calls }) => {
              assert.deepStrictEqual(exit, Exit.succeed(summary))
              assert.strictEqual(calls.length, 1)
            }),
          ),
        ),
      )
    }

    for (const invocation of invalidCompletions) {
      it.effect(`rejects ${invocation} without completing`, () =>
        AgentExecutor.AgentExecutor.use((executor) =>
          Effect.gen(function* () {
            const summaries: Array<string> = []
            const { environment } = yield* executor.capabilities
            const output = yield* executor
              .execute({
                environment,
                onEnvironment: () => Effect.void,
                script: `try { await ${invocation}; console.log("ACCEPTED") } catch (error) { console.log("REJECTED:", String(error)) } console.log("SCRIPT_SURVIVED")`,
                onTaskComplete: (summary) =>
                  Effect.sync(() => {
                    summaries.push(summary)
                  }),
                agentTasks: agentTasksUnavailable,
                onImage: () => Effect.void,
              })
              .pipe(Stream.mkString)
            assert.deepStrictEqual(
              summaries,
              [],
              "invalid input must not reach TaskCompleter",
            )
            assert.include(output, "REJECTED:")
            assert.match(output, /string/i)
            assert.include(output, "SCRIPT_SURVIVED")
            assert.notInclude(output, "ACCEPTED")
          }),
        ),
      )

      it.effect(
        `survives ${invocation} and completes on the next model call`,
        () =>
          AgentExecutor.AgentExecutor.use((executor) =>
            runAgentCollect({
              conversationMode: false,
              executor,
              respond: (_call, index) => {
                switch (index) {
                  case 0:
                    return Stream.fromIterable([
                      toolCall("invalid", `await ${invocation}`),
                    ])
                  case 1:
                    return Stream.fromIterable([
                      toolCall("retry", 'await taskComplete("recovered")'),
                    ])
                  default:
                    return Stream.die("unexpected model call after completion")
                }
              },
            }).pipe(
              Effect.map(({ exit, calls }) => {
                assert.deepStrictEqual(exit, Exit.succeed("recovered"))
                assert.strictEqual(calls.length, 2)
                const [result] = toolResults(calls[1]!.prompt)
                assert.isDefined(
                  result,
                  "the model must receive the recoverable tool error",
                )
                assert.match(String(result!.result), /string/i)
              }),
            ),
          ),
      )
    }
  },
)

// --- tests -------------------------------------------------------------------

describe("Agent usage", () => {
  for (const background of [false, true]) {
    it.effect(
      `aggregates nested subagent usage once (background: ${background})`,
      () =>
        Effect.gen(function* () {
          const { exit, outputs } = yield* runAgentCollect({
            executor: makeExecutor(({ script, environment, agentTasks }) =>
              Stream.fromEffect(
                Effect.gen(function* () {
                  const task = yield* agentTasks.subagent({
                    description: "Handle child request",
                    id: script,
                    prompt: "nested task",
                    background,
                    environment: new AgentExecutor.EnvironmentUpdate({
                      environment,
                      update: Option.none(),
                    }),
                  })
                  yield* agentTasks.waitTasks([task.id], { timeoutMs: 60_000 })
                  // Reading completion again must not add the child's usage again.
                  yield* agentTasks.taskOutput(task.id)
                  if (script === "subagent_1") {
                    yield* agentTasks.messageAgent({
                      id: task.id,
                      message: "follow up",
                    })
                    yield* agentTasks.waitTasks([task.id], {
                      timeoutMs: 60_000,
                    })
                  }
                  return "done"
                }).pipe(Effect.orDie),
              ),
            ),
            respond: (_call, index) => {
              switch (index) {
                case 0:
                  return Stream.make(
                    toolCall("root", "subagent_1"),
                    finish(100, "tool-calls", { read: 10, write: 1 }),
                  )
                case 1:
                  return Stream.make(
                    toolCall("child", "subagent_2"),
                    finish(200, "tool-calls", { read: 20, write: 2 }),
                  )
                case 2:
                  return Stream.fromIterable([
                    ...text("grandchild"),
                    finish(300, "stop", { read: 30, write: 3 }),
                  ])
                case 3:
                  return Stream.fromIterable([
                    ...text("child"),
                    finish(400, "stop", { read: 40, write: 4 }),
                  ])
                case 4:
                  return Stream.fromIterable([
                    ...text("resumed child"),
                    finish(50, "stop", { read: 5, write: 1 }),
                  ])
                case 5:
                  return Stream.fromIterable([
                    ...text("complete"),
                    finish(500, "stop", { read: 50, write: 5 }),
                  ])
                default:
                  return Stream.die(`unexpected call ${index}`)
              }
            },
          })
          assert.deepStrictEqual(exit, Exit.succeed("complete"))
          assert.deepStrictEqual(
            outputsOfTag(outputs, "SubagentStart").map((part) => part.id),
            [1, 2, 1],
          )
          const usage = outputsOfTag(outputs, "Usage")
          // Child context windows must never replace the parent's window.
          assert.deepStrictEqual(
            usage.map((part) => [part.inputTokens, part.contextTokens]),
            [
              [300, 0],
              [500, 0],
              [900, 0],
              [950, 0],
              [1050, 100],
              [1550, 500],
            ],
          )
          assert.deepStrictEqual(
            usage.at(-1),
            new AgentOutput.Usage({
              contextTokens: 500,
              inputTokens: 1550,
              outputTokens: 60,
              cacheRead: 155,
              cacheWrite: 16,
            }),
          )
        }),
    )
  }

  it.effect(
    "keeps background sibling usage out of the foreground output buffer",
    () =>
      Effect.gen(function* () {
        const reasoningStarted = yield* Deferred.make<void>()
        const backgroundDone = yield* Deferred.make<void>()
        // B completes while A holds the display lock, before A ends its reasoning.
        const { exit, outputs } = yield* runAgentCollect({
          executor: makeExecutor(({ environment, agentTasks }) =>
            Stream.fromEffect(
              Effect.gen(function* () {
                const update = new AgentExecutor.EnvironmentUpdate({
                  environment,
                  update: Option.none(),
                })
                const background = yield* agentTasks.subagent({
                  description: "Handle child request",
                  id: "subagent_1",
                  prompt: "sibling-b",
                  background: true,
                  environment: update,
                })
                yield* agentTasks
                  .waitTasks([background.id], { timeoutMs: 60_000 })
                  .pipe(
                    Effect.andThen(Deferred.done(backgroundDone, Exit.void)),
                    Effect.forkScoped,
                  )
                yield* agentTasks.subagent({
                  description: "Handle child request",
                  id: "subagent_2",
                  prompt: "sibling-a",
                  background: false,
                  environment: update,
                })
                return "done"
              }).pipe(Effect.scoped, Effect.orDie),
            ),
          ),
          respond: (_call, index) => {
            if (index === 0) {
              return Stream.make(toolCall("root", "siblings"), finish(100))
            }
            if (index === 1) {
              return Stream.fromEffect(Deferred.await(reasoningStarted)).pipe(
                Stream.flatMap(() =>
                  Stream.fromIterable([...text("b done"), finish(300, "stop")]),
                ),
              )
            }
            if (index === 2) {
              const [start, delta, end] = reasoning("thinking")
              return Stream.make(start!, delta!).pipe(
                Stream.concat(
                  Stream.fromEffect(
                    Deferred.done(reasoningStarted, Exit.void).pipe(
                      Effect.andThen(Deferred.await(backgroundDone)),
                      Effect.as(end!),
                    ),
                  ),
                ),
                Stream.concat(
                  Stream.fromIterable([...text("a done"), finish(200, "stop")]),
                ),
              )
            }
            return Stream.fromIterable([
              ...text("complete"),
              finish(400, "stop"),
            ])
          },
        })
        assert.deepStrictEqual(exit, Exit.succeed("complete"))
        const usage = outputsOfTag(outputs, "Usage")
        assert.deepStrictEqual(
          usage.map((part) => [part.inputTokens, part.contextTokens]),
          [
            [300, 0],
            [500, 0],
            [600, 100],
            [1000, 400],
          ],
        )
        assert.strictEqual(usage.at(-1)?.outputTokens, 40)
        const formatted = yield* Stream.fromIterable(outputs).pipe(
          OutputFormatter.pretty(),
          Stream.runCollect,
        )
        assert.include(
          stripVTControlCharacters(formatted.join("")),
          "Thinking: thinking\n\n",
        )
        assert.include(
          stripVTControlCharacters(formatted.join("")),
          "Usage: 0 context / 300 input / 10 output",
        )
      }),
  )

  it.effect("accumulates provider cache reads and writes", () =>
    Effect.gen(function* () {
      const { exit, outputs } = yield* runAgentCollect({
        executor: makeExecutor(() => Stream.succeed("done")),
        respond: (_call, index) => {
          switch (index) {
            case 0:
              return Stream.fromIterable([
                toolCall("call-1", "console.log('done')"),
                finish(100, "tool-calls", { read: 25, write: 5 }),
              ])
            case 1:
              return Stream.fromIterable([
                ...text("complete"),
                finish(60, "stop", { read: 15, write: 3 }),
              ])
            default:
              return Stream.die(`unexpected model call #${index}`)
          }
        },
      })

      assert.deepStrictEqual(exit, Exit.succeed("complete"))
      assert.deepStrictEqual(outputsOfTag(outputs, "Usage"), [
        new AgentOutput.Usage({
          contextTokens: 100,
          inputTokens: 100,
          outputTokens: 10,
          cacheRead: 25,
          cacheWrite: 5,
        }),
        new AgentOutput.Usage({
          contextTokens: 60,
          inputTokens: 160,
          outputTokens: 20,
          cacheRead: 40,
          cacheWrite: 8,
        }),
      ])
    }),
  )
})

describe("Agent execute output cap", () => {
  const dump = "DUMP-HEAD " + filler("log", 40_000) + " DUMP-TAIL"

  const runCapped = (
    compaction?: Partial<Compaction.CompactionConfigService>,
  ) =>
    runAgentCollect({
      compaction,
      executor: makeExecutor(() => Stream.succeed(dump)),
      respond: (_call, index) => {
        switch (index) {
          case 0:
            return Stream.fromIterable([
              toolCall("call-1", "await readFile({ path: 'x' })"),
              finish(500),
            ])
          case 1:
            return Stream.fromIterable([
              ...text("all done"),
              finish(600, "stop"),
            ])
          default:
            return Stream.die(`unexpected model call #${index}`)
        }
      },
    })

  it.effect("caps a single execute result over 32k chars in history", () =>
    Effect.gen(function* () {
      const { exit, calls, outputs, history } = yield* runCapped()
      assert.isTrue(Exit.isSuccess(exit), "turn should finish")
      assert.strictEqual(calls.length, 2)

      // What the model saw on the next call
      const [result] = toolResults(calls[1]!.prompt)
      assert.isDefined(result)
      const seen = result.result as string
      assert.isBelow(seen.length, dump.length)
      assert.isAtMost(seen.length, Compaction.executeOutputCapChars + 1_000)
      assert.isTrue(seen.startsWith("DUMP-HEAD"), "head kept")
      assert.isTrue(seen.endsWith("DUMP-TAIL"), "tail kept")
      assert.include(
        seen,
        "startLine",
        "marker tells the model to narrow the read",
      )

      // What was persisted in the live history (ACP persists this)
      const [persisted] = toolResults(history)
      assert.strictEqual(persisted?.result, seen)

      // Event for the CLI
      const capped = outputsOfTag(outputs, "ExecuteOutputCapped")
      assert.strictEqual(capped.length, 1)
      assert.strictEqual(capped[0]!.charsBefore, dump.length)
      assert.strictEqual(capped[0]!.charsAfter, seen.length)
    }),
  )

  it.effect("does not touch results under the cap", () =>
    Effect.gen(function* () {
      const small = "small output"
      const { calls, outputs } = yield* runAgentCollect({
        executor: makeExecutor(() => Stream.succeed(small)),
        respond: (_call, index) =>
          index === 0
            ? Stream.fromIterable([toolCall("call-1", "ls()"), finish(100)])
            : Stream.fromIterable(text("ok")),
      })
      const [result] = toolResults(calls[1]!.prompt)
      assert.strictEqual(result?.result, small)
      assert.strictEqual(outputsOfTag(outputs, "ExecuteOutputCapped").length, 0)
    }),
  )

  it.effect("still caps when compaction is disabled", () =>
    Effect.gen(function* () {
      const { exit, calls, outputs } = yield* runCapped({ enabled: false })
      assert.isTrue(Exit.isSuccess(exit))
      const [result] = toolResults(calls[1]!.prompt)
      assert.isAtMost(
        (result!.result as string).length,
        Compaction.executeOutputCapChars + 1_000,
      )
      assert.strictEqual(outputsOfTag(outputs, "ExecuteOutputCapped").length, 1)
      assert.strictEqual(outputsOfTag(outputs, "CompactionStarted").length, 0)
      assert.isTrue(
        calls.every((c) => !c.isSummarizer),
        "no summarizer call",
      )
    }),
  )
})

describe("Agent auto-compaction", () => {
  it.live(
    "streams the first call while compacting and applies the summary at the next call",
    () =>
      Effect.gen(function* () {
        const started = yield* Deferred.make<void>()
        const summarized = yield* Deferred.make<void>()
        let agentCalls = 0
        const { exit } = yield* runAgentCollect({
          history: fatHistory,
          compaction: {
            contextWindow: 12_000,
            reserveTokens: 2_000,
            keepRecentTokens: 9_000,
          },
          executor: makeExecutor(() =>
            Stream.fromEffect(Deferred.await(summarized).pipe(Effect.as("ok"))),
          ),
          respond: (call) => {
            assert.strictEqual(call.method, "streamText")
            if (call.isSummarizer) {
              assertSummarizerCall(call)
              return Stream.fromEffect(Deferred.await(started)).pipe(
                Stream.flatMap(() =>
                  Stream.fromIterable(text("BACKGROUND-SUMMARY")),
                ),
                Stream.ensuring(Deferred.done(summarized, Exit.void)),
              )
            }
            if (agentCalls++ === 0) {
              assert.include(promptJson(call.prompt), "SENTINEL-ONE")
              Deferred.doneUnsafe(started, Exit.void)
              return Stream.fromIterable([
                toolCall("call-3", "console.log('ok')"),
              ])
            }
            assertCompactedShape(call.prompt, "BACKGROUND-SUMMARY")
            assert.include(promptJson(call.prompt), "console.log('ok')")
            return Stream.fromIterable(text("answered"))
          },
        }).pipe(Effect.timeout("2 seconds"))
        assert.deepStrictEqual(exit, Exit.succeed("answered"))
      }),
  )

  it.live(
    "backs off after a threshold timeout and continues with the original prompt",
    () =>
      Effect.gen(function* () {
        let interrupted = false
        let agentCalls = 0
        const { exit, calls, outputs } = yield* runAgentCollect({
          history: fatHistory,
          turnTimeout: Duration.millis(100),
          compaction: {
            contextWindow: 12_000,
            reserveTokens: 2_000,
            keepRecentTokens: 9_000,
          },
          // The script outlasts the timeout, so the summary has timed out
          // by the next model call.
          executor: makeExecutor(() =>
            Stream.fromEffect(Effect.as(Effect.sleep("300 millis"), "ok")),
          ),
          respond: (call) => {
            if (call.isSummarizer) {
              assertSummarizerCall(call)
              return Stream.fromEffect(Effect.never).pipe(
                Stream.ensuring(
                  Effect.sync(() => {
                    interrupted = true
                  }),
                ),
              )
            }
            assert.include(promptJson(call.prompt), "SENTINEL-ONE")
            assert.isTrue(
              Option.isNone(Compaction.findPreviousSummary(call.prompt)),
            )
            return agentCalls++ < 2
              ? Stream.fromIterable([
                  toolCall(`call-${agentCalls + 2}`, "console.log('ok')"),
                  finish(17_000),
                ])
              : Stream.fromIterable(text("continued after timeout"))
          },
        }).pipe(Effect.timeout("2 seconds"))
        assert.deepStrictEqual(exit, Exit.succeed("continued after timeout"))
        assert.isTrue(interrupted)
        assert.strictEqual(calls.filter((call) => call.isSummarizer).length, 1)
        const ended = outputsOfTag(outputs, "CompactionEnded")
        assert.strictEqual(ended.length, 1)
        assert.strictEqual(ended[0]!.tokensAfter, ended[0]!.tokensBefore)
      }),
  )

  for (const reason of ["threshold", "overflow"] as const) {
    it.effect(
      `sends the full prompt to an incremental provider after ${reason} compaction`,
      () =>
        Effect.gen(function* () {
          // A Codex websocket session tracks every message it has sent. The
          // rewritten prompt starts with a new summary message, so the
          // tracker must fall back to a full send by itself.
          const tracker = yield* ResponseIdTracker.make
          tracker.markParts(fatHistory.content, "stale-response")
          assert.isTrue(Option.isSome(tracker.prepareUnsafe(fatHistory)))
          let summarized = false
          const result = yield* runAgentCollect({
            history: fatHistory,
            compaction: {
              contextWindow: reason === "threshold" ? 12_000 : 1_000_000,
              reserveTokens: 2_000,
              keepRecentTokens: 9_000,
            },
            respond: (call) => {
              if (call.isSummarizer) {
                summarized = true
                return Stream.fromIterable(text("TRACKER-SUMMARY"))
              }
              if (!summarized) return Stream.fail(contextLengthError)
              assert.isTrue(
                Option.isNone(tracker.prepareUnsafe(call.prompt)),
                "the compacted prompt must be sent in full",
              )
              assertCompactedShape(call.prompt, "TRACKER-SUMMARY")
              return Stream.fromIterable(text("full prompt sent"))
            },
          })
          assert.deepStrictEqual(result.exit, Exit.succeed("full prompt sent"))
        }),
    )
  }

  // Small window so the fat history trips the threshold: 20k - 4k = 16k tokens.
  const smallWindow = {
    contextWindow: 20_000,
    reserveTokens: 4_000,
    keepRecentTokens: 9_000,
  }

  it.effect(
    "compacts before the next call once usage crosses the threshold",
    () =>
      Effect.gen(function* () {
        const dump3 = "SENTINEL-THREE " + filler("third", 30_000)
        const { exit, calls, outputs } = yield* runAgentCollect({
          history: fatHistory,
          compaction: smallWindow,
          prompt: "Now read the third log",
          executor: makeExecutor(() => Stream.succeed(dump3)),
          respond: (call, index) => {
            switch (index) {
              case 0:
                // Real call: usage says we are over the threshold.
                return Stream.fromIterable([
                  toolCall("call-3", "await readFile({ path: 'big3.log' })"),
                  finish(17_000),
                ])
              case 1:
                assertSummarizerCall(call)
                return Stream.fromIterable([
                  ...text("SUMMARY-OF-EARLIER-WORK"),
                  finish(6_000, "stop"),
                ])
              case 2:
                return Stream.fromIterable([
                  ...text("continuing after compaction"),
                  finish(9_000, "stop"),
                ])
              default:
                return Stream.die(`unexpected model call #${index}`)
            }
          },
        })

        assert.deepStrictEqual(
          exit,
          Exit.succeed("continuing after compaction"),
        )
        assert.strictEqual(calls.length, 3)
        assert.isFalse(calls[0]!.isSummarizer)
        assert.isTrue(calls[1]!.isSummarizer)
        assert.isFalse(calls[2]!.isSummarizer)

        // Summarizer input: previous turns, execute dumps truncated to 2k.
        const summarizerJson = promptJson(calls[1]!.prompt)
        assert.include(summarizerJson, "Investigate the failing build")
        assert.isBelow(
          summarizerJson.length,
          20_000,
          "execute dumps truncated in summarizer input",
        )

        // Next real call: system + summary + kept tail, not the original dumps.
        const kept = assertCompactedShape(
          calls[2]!.prompt,
          "SUMMARY-OF-EARLIER-WORK",
        )
        const keptJson = promptJson(Prompt.fromMessages(kept))
        assert.notInclude(
          keptJson,
          "SENTINEL-ONE",
          "oldest dump summarized away",
        )
        assert.include(keptJson, "call-3", "newest execute turn kept")
        assert.include(
          keptJson,
          "Now read the third log",
          "current user prompt kept",
        )
        assert.notInclude(
          promptJson(calls[2]!.prompt),
          Compaction.summaryOpenTag + Compaction.summaryOpenTag,
        )

        // Call/result pairing is intact after the rewrite.
        const ids = toolCallIds(calls[2]!.prompt)
        for (const id of new Set(ids)) {
          assert.strictEqual(
            ids.filter((x) => x === id).length,
            2,
            `pair intact for ${id}`,
          )
        }

        // Events
        const started = outputsOfTag(outputs, "CompactionStarted")
        const ended = outputsOfTag(outputs, "CompactionEnded")
        assert.strictEqual(started.length, 1)
        assert.strictEqual(started[0]!.reason, "threshold")
        assert.strictEqual(ended.length, 1)
        assert.strictEqual(ended[0]!.reason, "threshold")
        assert.isBelow(ended[0]!.tokensAfter, ended[0]!.tokensBefore)
      }),
  )

  it.effect(
    "estimates from prompt size when no usage has been seen (session load)",
    () =>
      Effect.gen(function* () {
        // fatHistory is ~15k tokens by estimate; threshold is 16k, so bump the window down.
        const { exit, calls } = yield* runAgentCollect({
          history: fatHistory,
          compaction: {
            contextWindow: 12_000,
            reserveTokens: 2_000,
            keepRecentTokens: 9_000,
          },
          prompt: "continue",
          respond: (call, index) => {
            switch (index) {
              case 0:
                assertSummarizerCall(call)
                return Stream.fromIterable(text("LOADED-SUMMARY"))
              case 1:
                return Stream.fromIterable([
                  ...text("hello again"),
                  finish(8_000, "stop"),
                ])
              default:
                return Stream.die(`unexpected model call #${index}`)
            }
          },
        })
        assert.deepStrictEqual(exit, Exit.succeed("hello again"))
        assert.strictEqual(calls.length, 2)
        const kept = assertCompactedShape(calls[1]!.prompt, "LOADED-SUMMARY")
        assert.include(promptJson(Prompt.fromMessages(kept)), "continue")
      }),
  )

  it.effect("folds the previous summary into the next compaction", () =>
    Effect.gen(function* () {
      const alreadyCompacted = Prompt.fromMessages([
        user(Compaction.wrapSummary("FIRST-SUMMARY")),
        ...fatHistory.content,
      ])
      const { exit, calls } = yield* runAgentCollect({
        history: alreadyCompacted,
        compaction: {
          contextWindow: 12_000,
          reserveTokens: 2_000,
          keepRecentTokens: 9_000,
        },
        prompt: "continue",
        respond: (call, index) => {
          switch (index) {
            case 0:
              assertSummarizerCall(call)
              assert.include(promptJson(call.prompt), "FIRST-SUMMARY")
              return Stream.fromIterable(text("SECOND-SUMMARY"))
            case 1:
              return Stream.fromIterable(text("ok"))
            default:
              return Stream.die(`unexpected model call #${index}`)
          }
        },
      })
      assert.deepStrictEqual(exit, Exit.succeed("ok"))
      const rewritten = calls[1]!.prompt
      assertCompactedShape(rewritten, "SECOND-SUMMARY")
      const wrappedCount =
        promptJson(rewritten).split(Compaction.summaryOpenTag).length - 1
      assert.strictEqual(
        wrappedCount,
        1,
        "only one summary message after re-compaction",
      )
    }),
  )

  it.effect("is a no-op when the keep tail is the whole prompt", () =>
    Effect.gen(function* () {
      const { exit, calls, outputs } = yield* runAgentCollect({
        // Tiny window but a huge keep budget: nothing to summarize.
        compaction: {
          contextWindow: 1_000,
          reserveTokens: 100,
          keepRecentTokens: 1_000_000,
        },
        respond: (_call, index) =>
          index === 0
            ? Stream.fromIterable([toolCall("call-1", "ls()"), finish(950)])
            : Stream.fromIterable(text("done")),
        executor: makeExecutor(() => Stream.succeed("files")),
      })
      assert.deepStrictEqual(exit, Exit.succeed("done"))
      assert.isTrue(
        calls.every((c) => !c.isSummarizer),
        "no summarizer call",
      )
      assert.strictEqual(outputsOfTag(outputs, "CompactionStarted").length, 0)
    }),
  )

  it.effect("does not compact when disabled", () =>
    Effect.gen(function* () {
      const { exit, calls, outputs } = yield* runAgentCollect({
        history: fatHistory,
        compaction: { ...smallWindow, enabled: false },
        respond: (_call, index) =>
          index === 0
            ? Stream.fromIterable([
                ...text("no compaction"),
                finish(17_000, "stop"),
              ])
            : Stream.die(`unexpected model call #${index}`),
      })
      assert.deepStrictEqual(exit, Exit.succeed("no compaction"))
      assert.strictEqual(calls.length, 1)
      assert.include(promptJson(calls[0]!.prompt), "SENTINEL-ONE")
      assert.strictEqual(outputsOfTag(outputs, "CompactionStarted").length, 0)
    }),
  )

  it.effect("skips a failed threshold compaction and continues the turn", () =>
    Effect.gen(function* () {
      const { exit, calls, outputs } = yield* runAgentCollect({
        history: fatHistory,
        compaction: {
          contextWindow: 12_000,
          reserveTokens: 2_000,
          keepRecentTokens: 9_000,
        },
        respond: (call, index) => {
          switch (index) {
            case 0:
              assertSummarizerCall(call)
              return Stream.fail(providerError)
            case 1:
              assert.isFalse(call.isSummarizer)
              assert.include(
                promptJson(call.prompt),
                "SENTINEL-ONE",
                "uncompacted prompt sent",
              )
              return Stream.fromIterable(text("carried on"))
            default:
              return Stream.die(`unexpected model call #${index}`)
          }
        },
      })
      assert.deepStrictEqual(exit, Exit.succeed("carried on"))
      assert.strictEqual(calls.length, 2)
      const started = outputsOfTag(outputs, "CompactionStarted")
      const ended = outputsOfTag(outputs, "CompactionEnded")
      assert.strictEqual(started.length, 1)
      assert.strictEqual(
        ended.length,
        1,
        "failed compaction must close its progress event",
      )
      assert.strictEqual(ended[0]!.reason, "threshold")
      assert.strictEqual(ended[0]!.tokensAfter, ended[0]!.tokensBefore)
    }),
  )

  it.live(
    "does not finish a summary on the model of a send that has ended",
    () =>
      Effect.scoped(
        Effect.gen(function* () {
          const firstSendDone = yield* Deferred.make<void>()
          const agentPrompts: Array<Prompt.Prompt> = []
          // Built for each send, like the ACP model. Its client stops
          // working once the send that built it has ended.
          const modelLayer = Layer.mergeAll(
            Layer.effect(
              LanguageModel.LanguageModel,
              Effect.gen(function* () {
                let closed = false
                yield* Effect.addFinalizer(() =>
                  Effect.sync(() => {
                    closed = true
                  }),
                )
                return yield* LanguageModel.make({
                  generateText: () => Effect.succeed([]),
                  streamText: (options) => {
                    if (options.tools.length > 0) {
                      agentPrompts.push(options.prompt)
                      return Stream.fromIterable(text("answered"))
                    }
                    return Stream.fromEffect(
                      Deferred.await(firstSendDone),
                    ).pipe(
                      Stream.flatMap(() =>
                        closed
                          ? Stream.fail(providerError)
                          : Stream.fromIterable(text("SECOND-SEND-SUMMARY")),
                      ),
                    )
                  },
                })
              }),
            ),
            Layer.succeed(Model.ProviderName, "test-provider"),
            Layer.succeed(Model.ModelName, "test-model"),
          )
          const agent = yield* Agent.make.pipe(
            Effect.provideService(AgentExecutor.AgentExecutor, makeExecutor()),
          )
          MutableRef.set(agent.history, fatHistory)
          const send = (prompt: string) =>
            agent.send({ prompt }).pipe(
              Effect.flatMap((stream) =>
                stream.pipe(
                  Stream.runDrain,
                  Effect.as(""),
                  Effect.catchTag("AgentFinished", (finished) =>
                    Effect.succeed(finished.summary),
                  ),
                ),
              ),
              Effect.provide(
                Layer.mergeAll(
                  modelLayer,
                  Agent.ConversationMode.layer(true),
                  Compaction.CompactionConfig.layer({
                    contextWindow: 12_000,
                    reserveTokens: 2_000,
                    keepRecentTokens: 9_000,
                  }),
                ),
              ),
            )

          assert.strictEqual(yield* send("first"), "answered")
          // The summary is still in flight when the first send ends.
          yield* Deferred.done(firstSendDone, Exit.void)
          assert.strictEqual(yield* send("second"), "answered")

          assert.strictEqual(agentPrompts.length, 2)
          assertCompactedShape(agentPrompts[1]!, "SECOND-SEND-SUMMARY")
        }),
      ).pipe(Effect.timeout("2 seconds")),
  )

  it.live("waits for a running threshold summary when the call overflows", () =>
    Effect.gen(function* () {
      const callStarted = yield* Deferred.make<void>()
      let summarizerCalls = 0
      let agentCalls = 0
      const { exit, calls } = yield* runAgentCollect({
        history: fatHistory,
        compaction: {
          contextWindow: 12_000,
          reserveTokens: 2_000,
          keepRecentTokens: 9_000,
        },
        respond: (call) => {
          if (call.isSummarizer) {
            if (summarizerCalls++ > 0) {
              return Stream.fromIterable(text("OVERFLOW-SUMMARY"))
            }
            // Still running when the call overflows.
            return Stream.fromEffect(
              Deferred.await(callStarted).pipe(
                Effect.andThen(Effect.sleep("50 millis")),
              ),
            ).pipe(
              Stream.flatMap(() =>
                Stream.fromIterable(text("BACKGROUND-SUMMARY")),
              ),
            )
          }
          switch (agentCalls++) {
            case 0:
              Deferred.doneUnsafe(callStarted, Exit.void)
              return Stream.fail(contextLengthError)
            case 1:
              return Stream.fromIterable(text("recovered"))
            default:
              return Stream.die(`unexpected model call #${agentCalls}`)
          }
        },
      }).pipe(Effect.timeout("2 seconds"))

      assert.deepStrictEqual(exit, Exit.succeed("recovered"))
      assert.strictEqual(
        summarizerCalls,
        1,
        "the running summary must be awaited, not started over",
      )
      const last = calls.findLast((call) => !call.isSummarizer)!
      assertCompactedShape(last.prompt, "BACKGROUND-SUMMARY")
    }),
  )
})

describe("Agent overflow compaction", () => {
  // Large window: the threshold never fires, only the overflow path can.
  const bigWindow = {
    contextWindow: 1_000_000,
    reserveTokens: 1_000,
    keepRecentTokens: 9_000,
  }

  it.live(
    "can compact again after a timeout interrupts the first overflow summary",
    () =>
      Effect.gen(function* () {
        let interrupted = false
        const { exit, calls } = yield* runAgentCollect({
          history: fatHistory,
          compaction: bigWindow,
          turnTimeout: Duration.millis(100),
          respond: (call, index) => {
            switch (index) {
              case 0:
                assert.isFalse(call.isSummarizer)
                assert.include(promptJson(call.prompt), "SENTINEL-ONE")
                return Stream.fail(contextLengthError)
              case 1:
                assertSummarizerCall(call)
                return Stream.fromEffect(Effect.never).pipe(
                  Stream.ensuring(
                    Effect.sync(() => {
                      interrupted = true
                    }),
                  ),
                )
              case 2:
                // The stalled summary is retried once without re-sending
                // the fat prompt.
                assertSummarizerCall(call)
                assert.isTrue(interrupted)
                return Stream.fromIterable(text("RECOVERED-SUMMARY"))
              case 3:
                assertCompactedShape(call.prompt, "RECOVERED-SUMMARY")
                return Stream.fromIterable(text("recovered after timeout"))
              default:
                return Stream.die(`unexpected model call #${index}`)
            }
          },
        }).pipe(Effect.timeout("2 seconds"))
        assert.deepStrictEqual(exit, Exit.succeed("recovered after timeout"))
        assert.strictEqual(calls.length, 4)
      }),
  )

  it.live("compacts once and retries after a context-length error", () =>
    Effect.gen(function* () {
      const { exit, calls, outputs } = yield* runAgentCollect({
        history: fatHistory,
        compaction: bigWindow,
        prompt: "continue",
        respond: (call, index) => {
          switch (index) {
            case 0:
              assert.isFalse(call.isSummarizer)
              return Stream.fail(contextLengthError)
            case 1:
              assertSummarizerCall(call)
              return Stream.fromIterable(text("OVERFLOW-SUMMARY"))
            case 2:
              assert.isFalse(call.isSummarizer)
              return Stream.fromIterable([
                ...text("recovered"),
                finish(5_000, "stop"),
              ])
            default:
              return Stream.die(`unexpected model call #${index}`)
          }
        },
      })

      assert.deepStrictEqual(exit, Exit.succeed("recovered"))
      assert.strictEqual(calls.length, 3)
      const kept = assertCompactedShape(calls[2]!.prompt, "OVERFLOW-SUMMARY")
      assert.notInclude(promptJson(Prompt.fromMessages(kept)), "SENTINEL-ONE")
      assert.include(promptJson(Prompt.fromMessages(kept)), "continue")

      const started = outputsOfTag(outputs, "CompactionStarted")
      assert.strictEqual(started.length, 1)
      assert.strictEqual(started[0]!.reason, "overflow")
      assert.strictEqual(
        outputsOfTag(outputs, "CompactionEnded")[0]?.reason,
        "overflow",
      )
    }),
  )

  it.live(
    "fails the turn when the retry after compaction overflows again",
    () =>
      Effect.gen(function* () {
        const { exit, calls } = yield* runAgentCollect({
          history: fatHistory,
          compaction: bigWindow,
          respond: (call, index) => {
            switch (index) {
              case 0:
                return Stream.fail(contextLengthError)
              case 1:
                assertSummarizerCall(call)
                return Stream.fromIterable(text("SUMMARY"))
              case 2:
                return Stream.fail(contextLengthError)
              default:
                return Stream.die(
                  `unexpected model call #${index}: must not retry forever`,
                )
            }
          },
        })
        assert.isTrue(Exit.isFailure(exit), "turn must fail")
        const error = Option.getOrThrow(Exit.findErrorOption(exit))
        assert(error._tag === "AiError")
        assert.strictEqual(error.reason._tag, "InvalidRequestError")
        assert.strictEqual(calls.length, 3)
      }),
  )

  it.live(
    "compacts a retryable context-length error before retrying the original prompt",
    () =>
      Effect.gen(function* () {
        const error = AiError.make({
          module: "OpenAiLanguageModel",
          method: "streamText",
          reason: new AiError.InternalProviderError({
            description: "maximum context length is 236000 tokens",
          }),
        })
        assert.isTrue(error.isRetryable)
        const { exit, calls, outputs } = yield* runAgentCollect({
          history: fatHistory,
          compaction: bigWindow,
          respond: (_call, index) => {
            switch (index) {
              case 0:
                return Stream.fail(error)
              case 1:
                return Stream.fromIterable(text("RETRYABLE-SUMMARY"))
              case 2:
                return Stream.fromIterable(text("recovered"))
              default:
                return Stream.die(`unexpected model call #${index}`)
            }
          },
        })
        assert.deepStrictEqual(
          calls.map((call) => call.isSummarizer),
          [false, true, false],
          "overflow compaction must precede any retry of the original prompt",
        )
        assert.deepStrictEqual(exit, Exit.succeed("recovered"))
        assert.include(promptJson(calls[0]!.prompt), "SENTINEL-ONE")
        assertCompactedShape(calls[2]!.prompt, "RETRYABLE-SUMMARY")
        assert.notInclude(promptJson(calls[2]!.prompt), "SENTINEL-ONE")
        assert.strictEqual(outputsOfTag(outputs, "ErrorRetry").length, 0)
        assert.strictEqual(
          outputsOfTag(outputs, "CompactionStarted")[0]?.reason,
          "overflow",
        )
      }),
  )

  it.live("fails the turn when the overflow compaction itself fails", () =>
    Effect.gen(function* () {
      const { exit, calls } = yield* runAgentCollect({
        history: fatHistory,
        compaction: bigWindow,
        respond: (call, index) => {
          switch (index) {
            case 0:
              return Stream.fail(contextLengthError)
            case 1:
              assertSummarizerCall(call)
              return Stream.fail(providerError)
            default:
              return Stream.die(`unexpected model call #${index}`)
          }
        },
      })
      assert.isTrue(Exit.isFailure(exit), "turn must fail")
      assert.strictEqual(calls.length, 2)
    }),
  )

  it.live("fails without compacting when the kill switch is on", () =>
    Effect.gen(function* () {
      const { exit, calls, outputs } = yield* runAgentCollect({
        history: fatHistory,
        compaction: { ...bigWindow, enabled: false },
        respond: (_call, index) =>
          index === 0
            ? Stream.fail(contextLengthError)
            : Stream.die(`unexpected model call #${index}`),
      })
      assert.isTrue(Exit.isFailure(exit))
      assert.strictEqual(calls.length, 1)
      assert.strictEqual(outputsOfTag(outputs, "CompactionStarted").length, 0)
    }),
  )

  it.live("retries other retryable errors without compacting", () =>
    Effect.gen(function* () {
      const { exit, calls, outputs } = yield* runAgentCollect({
        history: fatHistory,
        compaction: bigWindow,
        respond: (call, index) => {
          switch (index) {
            case 0:
              return Stream.fail(providerError)
            case 1:
              assert.isFalse(
                call.isSummarizer,
                "must not summarize on a provider error",
              )
              assert.include(
                promptJson(call.prompt),
                "SENTINEL-ONE",
                "same prompt retried",
              )
              return Stream.fromIterable(text("second try worked"))
            default:
              return Stream.die(`unexpected model call #${index}`)
          }
        },
      })
      assert.deepStrictEqual(exit, Exit.succeed("second try worked"))
      assert.strictEqual(calls.length, 2)
      assert.strictEqual(outputsOfTag(outputs, "ErrorRetry").length, 1)
      assert.strictEqual(outputsOfTag(outputs, "CompactionStarted").length, 0)
    }),
  )
})

describe("Agent retry limit", () => {
  it.live(
    "fails with RetriesExhausted once model errors and turn timeouts reach MaxRetries",
    () =>
      Effect.gen(function* () {
        const { exit, calls } = yield* runAgentCollect({
          maxRetries: 2,
          turnTimeout: Duration.millis(100),
          respond: (_call, index) => {
            switch (index) {
              case 0:
                return Stream.fail(providerError)
              case 1:
                return Stream.fromEffect(Effect.never)
              case 2:
                return Stream.fail(providerError)
              default:
                return Stream.die(
                  `unexpected model call #${index}: must stop retrying`,
                )
            }
          },
        }).pipe(Effect.timeout("3 seconds"))
        assert.strictEqual(calls.length, 3)
        const error = Option.getOrThrow(Exit.findErrorOption(exit))
        assert(error._tag === "RetriesExhausted")
        assert.strictEqual(error.retries, 2)
        assert.strictEqual(error.error.reason._tag, "InternalProviderError")
      }),
  )
})

const reasoning = (content: string): Array<Response.StreamPartEncoded> => [
  { type: "reasoning-start", id: "r" },
  { type: "reasoning-delta", id: "r", delta: content },
  { type: "reasoning-end", id: "r" },
]

// Conversation mode ends the turn on a response without a tool call, so a
// response that never finished or failed must be retried instead.
describe("Agent incomplete responses", () => {
  const cases: ReadonlyArray<{
    readonly name: string
    readonly response: ReadonlyArray<Response.StreamPartEncoded>
  }> = [
    {
      name: "a stream that ends without a finish part",
      response: reasoning("Checking the parser"),
    },
    {
      name: "an error response",
      response: [
        ...reasoning("Checking the parser"),
        { type: "error", error: { message: "upstream failed" } },
        finish(100, "error"),
      ],
    },
  ]

  for (const { name, response } of cases) {
    it.live(`retries ${name} instead of ending the turn`, () =>
      Effect.gen(function* () {
        const { exit, calls, outputs } = yield* runAgentCollect({
          respond: (_call, index) => {
            switch (index) {
              case 0:
                return Stream.fromIterable(response)
              case 1:
                return Stream.fromIterable([
                  ...text("the answer"),
                  finish(100, "stop"),
                ])
              default:
                return Stream.die(`unexpected model call #${index}`)
            }
          },
        })
        assert.strictEqual(calls.length, 2, "the model is called again")
        assert.deepStrictEqual(exit, Exit.succeed("the answer"))
        assert.strictEqual(outputsOfTag(outputs, "ErrorRetry").length, 1)
      }),
    )
  }

  // An empty response is neither an answer nor a failure, so the loop starts
  // another turn without reporting an error.
  it.live("starts another turn after a finished response with no text", () =>
    Effect.gen(function* () {
      const { exit, calls, outputs } = yield* runAgentCollect({
        respond: (_call, index) => {
          switch (index) {
            case 0:
              return Stream.fromIterable([
                ...reasoning("Nothing to do"),
                finish(100, "stop"),
              ])
            case 1:
              return Stream.fromIterable([
                ...text("the answer"),
                finish(100, "stop"),
              ])
            default:
              return Stream.die(`unexpected model call #${index}`)
          }
        },
      })
      assert.strictEqual(calls.length, 2, "the model is called again")
      assert.deepStrictEqual(exit, Exit.succeed("the answer"))
      assert.strictEqual(outputsOfTag(outputs, "ErrorRetry").length, 0)
    }),
  )

  it.live("keeps a tool result when the response then reports an error", () =>
    Effect.gen(function* () {
      let executions = 0
      const { exit, calls } = yield* runAgentCollect({
        executor: makeExecutor(() =>
          Stream.sync(() => {
            executions++
            return "wrote notes.txt"
          }),
        ),
        respond: (call, index) => {
          if (index === 0) {
            return Stream.fromIterable([
              toolCall("call-1", "await writeFile('notes.txt')"),
              { type: "error", error: { message: "upstream failed" } },
              finish(100),
            ])
          }
          if (index > 2) return Stream.die(`unexpected model call #${index}`)
          // Without the result, a model asks for the same write again.
          return promptJson(call.prompt).includes("wrote notes.txt")
            ? Stream.fromIterable([...text("the answer"), finish(100, "stop")])
            : Stream.fromIterable([
                toolCall(`call-${index + 1}`, "await writeFile('notes.txt')"),
                finish(100),
              ])
        },
      })
      assert.deepStrictEqual(
        {
          executions,
          resultSent: promptJson(calls[1]!.prompt).includes("wrote notes.txt"),
        },
        { executions: 1, resultSent: true },
      )
      assert.deepStrictEqual(exit, Exit.succeed("the answer"))
    }),
  )
})

describe("Agent history events", () => {
  it.effect(
    "rebuild the agent's history from the history it was resumed with",
    () =>
      Effect.gen(function* () {
        const { exit, outputs, history } = yield* runAgentCollect({
          history: fatHistory,
          compaction: {
            contextWindow: 12_000,
            reserveTokens: 2_000,
            keepRecentTokens: 9_000,
          },
          executor: makeExecutor(() => Stream.succeed("listed")),
          respond: (call, index) => {
            switch (index) {
              case 0:
                assertSummarizerCall(call)
                return Stream.fromIterable(text("SUMMARY"))
              case 1:
                return Stream.fromIterable([
                  toolCall("call-3", "console.log(await ls('.'))"),
                  finish(500),
                ])
              case 2:
                return Stream.fromIterable([
                  ...text("done"),
                  finish(600, "stop"),
                ])
              default:
                return Stream.die(`unexpected model call #${index}`)
            }
          },
        })
        assert.deepStrictEqual(exit, Exit.succeed("done"))

        let replayed: Array<Prompt.Message> = [...fatHistory.content]
        for (const output of outputs) {
          if (output._tag === "HistoryAppended") {
            replayed.push(...output.messages)
          } else if (output._tag === "HistoryReplaced") {
            replayed = [...output.messages]
          }
        }
        assert.strictEqual(outputsOfTag(outputs, "HistoryReplaced").length, 1)
        assert.strictEqual(
          promptJson(Prompt.fromMessages(replayed)),
          promptJson(
            Prompt.fromMessages(
              history.content.filter((message) => message.role !== "system"),
            ),
          ),
        )
      }),
  )
})

describe("Agent session restarts", () => {
  it.effect("reports a provider session restart with its cost", () =>
    Effect.gen(function* () {
      const { exit, outputs } = yield* runAgentCollect({
        respond: (_call, index) =>
          index === 0
            ? Stream.fromIterable([toolCall("call-1", "ls()"), finish(1_000)])
            : Stream.fromIterable([
                ...text("done"),
                {
                  ...finish(30_000, "stop", { write: 25_000 }),
                  metadata: {
                    clanka: { historyResent: { reason: "history-changed" } },
                  },
                },
              ]),
      })
      assert.deepStrictEqual(exit, Exit.succeed("done"))
      const restarts = outputsOfTag(outputs, "SessionRestarted")
      assert.lengthOf(restarts, 1)
      assert.strictEqual(restarts[0]!.reason, "history-changed")
      assert.strictEqual(restarts[0]!.contextTokens, 30_000)
      assert.strictEqual(restarts[0]!.cacheWrite, 25_000)
    }),
  )
})

it.effect(
  "formats displayed scripts without changing execution or history",
  () =>
    Effect.gen(function* () {
      const script = "const n=1;console.log(n);"
      const executed: Array<string> = []
      const result = yield* runAgentCollect({
        conversationMode: true,
        executor: makeExecutor(({ script }) => {
          executed.push(script)
          return Stream.empty
        }),
        respond: (_call, index) =>
          Stream.fromIterable(
            index === 0
              ? [toolCall("format", script), finish(10)]
              : text("done"),
          ),
      })
      assert.deepStrictEqual(executed, [script])
      assert.deepStrictEqual(
        outputsOfTag(result.outputs, "ScriptDelta").map((part) => part.delta),
        ["const n=1;\nconsole.log(n);"],
      )
      const call = result.history.content
        .flatMap((message) =>
          message.role === "assistant" ? message.content : [],
        )
        .find((part) => part.type === "tool-call")
      assert.deepStrictEqual(
        call?.type === "tool-call" ? call.params : undefined,
        { script },
      )
    }),
)

it.effect(
  "emits model text and reasoning as separate output events and ends conversation mode with only the final text",
  () =>
    Effect.gen(function* () {
      const { exit, calls, outputs } = yield* runAgentCollect({
        conversationMode: true,
        executor: makeExecutor(() => Stream.succeed("checked")),
        respond: (_call, index) => {
          switch (index) {
            case 0:
              return Stream.fromIterable([
                ...reasoning("plan the check"),
                // Empty text block (including a zero-length delta) should not emit TextStart/TextEnd.
                { type: "text-start", id: "empty" },
                { type: "text-delta", id: "empty", delta: "" },
                { type: "text-end", id: "empty" },
                ...text("Checking now."),
                toolCall("call-1", "console.log('hi')"),
                finish(100, "tool-calls"),
              ])
            case 1:
              return Stream.fromIterable([
                ...reasoning("summarize the result"),
                { type: "text-start", id: "final" },
                { type: "text-delta", id: "final", delta: "All " },
                { type: "text-delta", id: "final", delta: "good." },
                { type: "text-end", id: "final" },
                finish(120, "stop"),
              ])
            default:
              return Stream.die(`unexpected model call #${index}`)
          }
        },
      })

      assert.strictEqual(calls.length, 2)
      assert.deepStrictEqual(exit, Exit.succeed("All good."))

      const streamEvents = outputs.filter(
        (output) =>
          output._tag === "ReasoningStart" ||
          output._tag === "ReasoningDelta" ||
          output._tag === "ReasoningEnd" ||
          output._tag === "TextStart" ||
          output._tag === "TextDelta" ||
          output._tag === "TextEnd" ||
          output._tag === "ScriptOutput",
      )
      assert.deepStrictEqual(streamEvents, [
        new AgentOutput.ReasoningStart(),
        new AgentOutput.ReasoningDelta({ delta: "plan the check" }),
        new AgentOutput.ReasoningEnd(),
        new AgentOutput.TextStart(),
        new AgentOutput.TextDelta({ delta: "Checking now." }),
        new AgentOutput.TextEnd(),
        new AgentOutput.ScriptOutput({ output: "checked" }),
        new AgentOutput.ReasoningStart(),
        new AgentOutput.ReasoningDelta({ delta: "summarize the result" }),
        new AgentOutput.ReasoningEnd(),
        new AgentOutput.TextStart(),
        new AgentOutput.TextDelta({ delta: "All " }),
        new AgentOutput.TextDelta({ delta: "good." }),
        new AgentOutput.TextEnd(),
      ])

      const encodeOutput = Schema.encodeEffect(AgentOutput.Output)
      const decodeOutput = Schema.decodeUnknownEffect(AgentOutput.Output)
      for (const event of streamEvents) {
        assert.deepStrictEqual(
          yield* decodeOutput(yield* encodeOutput(event)),
          event,
        )
      }
    }),
)

it.live("closes a text block the model call left open before retrying", () =>
  Effect.gen(function* () {
    const { exit, outputs } = yield* runAgentCollect({
      conversationMode: true,
      respond: (_call, index) => {
        switch (index) {
          case 0:
            return Stream.fromIterable<Response.StreamPartEncoded>([
              { type: "text-start", id: "t" },
              { type: "text-delta", id: "t", delta: "All go" },
            ]).pipe(Stream.concat(Stream.fail(providerError)))
          case 1:
            return Stream.fromIterable([
              ...text("All good."),
              finish(120, "stop"),
            ])
          default:
            return Stream.die(`unexpected model call #${index}`)
        }
      },
    })

    assert.deepStrictEqual(exit, Exit.succeed("All good."))
    assert.deepStrictEqual(
      outputs.flatMap((output) =>
        output._tag === "TextStart" ||
        output._tag === "TextDelta" ||
        output._tag === "TextEnd" ||
        output._tag === "ErrorRetry"
          ? [output._tag]
          : [],
      ),
      [
        "TextStart",
        "TextDelta",
        "TextEnd",
        "ErrorRetry",
        "TextStart",
        "TextDelta",
        "TextEnd",
      ],
    )
  }),
)

it.effect(
  "keeps an open text block intact when an earlier part ends late",
  () =>
    Effect.gen(function* () {
      const { exit, outputs } = yield* runAgentCollect({
        conversationMode: true,
        respond: (_call, index) =>
          index === 0
            ? Stream.fromIterable([
                { type: "text-start", id: "A" },
                { type: "text-delta", id: "A", delta: "one" },
                { type: "reasoning-start", id: "R" },
                { type: "reasoning-delta", id: "R", delta: "why" },
                { type: "text-start", id: "B" },
                { type: "text-delta", id: "B", delta: "tw" },
                { type: "text-end", id: "A" },
                { type: "text-delta", id: "B", delta: "o" },
                { type: "reasoning-end", id: "R" },
                { type: "text-end", id: "B" },
                finish(120, "stop"),
              ])
            : Stream.die(`unexpected model call #${index}`),
      })

      assert.deepStrictEqual(exit, Exit.succeed("one\n\ntwo"))
      const streamEvents = outputs.filter(
        (output) =>
          output._tag === "ReasoningStart" ||
          output._tag === "ReasoningDelta" ||
          output._tag === "ReasoningEnd" ||
          output._tag === "TextStart" ||
          output._tag === "TextDelta" ||
          output._tag === "TextEnd",
      )
      assert.deepStrictEqual(streamEvents, [
        new AgentOutput.TextStart(),
        new AgentOutput.TextDelta({ delta: "one" }),
        new AgentOutput.TextEnd(),
        new AgentOutput.ReasoningStart(),
        new AgentOutput.ReasoningDelta({ delta: "why" }),
        new AgentOutput.ReasoningEnd(),
        new AgentOutput.TextStart(),
        new AgentOutput.TextDelta({ delta: "tw" }),
        new AgentOutput.TextDelta({ delta: "o" }),
        new AgentOutput.TextEnd(),
      ])
    }),
)
