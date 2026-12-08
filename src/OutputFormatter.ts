/**
 * @since 1.0.0
 */
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"
import * as PubSub from "effect/PubSub"
import * as Semaphore from "effect/Semaphore"
import * as Context from "effect/Context"
import * as Stream from "effect/Stream"
import {
  type AgentFinished,
  type Output,
  ReasoningEnd,
  ScriptEnd,
  TextEnd,
} from "./AgentOutput.ts"
import chalk from "chalk"
import type * as Prompt from "effect/ai/Prompt"
import * as Cause from "effect/Cause"
import { identity } from "effect/Function"
import * as Predicate from "effect/Predicate"

/**
 * @since 1.0.0
 * @category Models
 */
export type OutputFormatter = <E, R>(
  stream: Stream.Stream<Output, AgentFinished | E, R>,
) => Stream.Stream<string, Exclude<E, AgentFinished>, R>

/**
 * @since 1.0.0
 * @category Pretty
 */
export const pretty = (options?: {
  readonly outputTruncation?: number | boolean | undefined
}): OutputFormatter => {
  const maxLines =
    typeof options?.outputTruncation === "number"
      ? options.outputTruncation
      : 20
  const truncate =
    options?.outputTruncation === true ||
    typeof options?.outputTruncation === "number"
      ? (text: string): string => {
          const lines = text.split("\n")
          if (lines.length > maxLines) {
            return (
              lines.slice(0, maxLines).join("\n") +
              `\n... (truncated, total ${lines.length} lines)`
            )
          }
          return text
        }
      : identity
  return (stream) =>
    stream.pipe(
      deferBlockOutput,
      Stream.map((output) => {
        let prefix = ""
        if (output._tag === "SubagentPart") {
          prefix = chalk.magenta(`Subagent #${output.id}:`) + " "
          output = output.part
        }
        switch (output._tag) {
          case "AgentStart": {
            return `${chalkAgentHeading(`${subagentIcon} Agent #${output.id} starting (${output.modelAndProvider})`)}\n\n${promptToString(output.prompt)}\n\n`
          }
          case "SubagentStart": {
            const mode = output.background ? " in the background" : ""
            return `${chalkSubagentHeading(`${subagentIcon} Subagent #${output.id} starting${mode} (${output.modelAndProvider})`)}

${chalk.dim(output.prompt)}\n\n`
          }
          case "SubagentComplete": {
            switch (output.status) {
              case "completed":
                return `${chalkSubagentHeading(`${subagentIcon} Subagent #${output.id} complete`)}

${output.summary}\n\n`
              case "failed":
                return `${chalk.bold.red(`${subagentIcon} Subagent #${output.id} failed`)}

${chalk.dim(output.summary)}\n\n`
              case "cancelled":
                return `${chalkSubagentHeading(`${subagentIcon} Subagent #${output.id} cancelled`)}\n\n`
            }
          }
          case "ReasoningStart": {
            return (
              prefix + chalkReasoningHeading(`${thinkingIcon} Thinking:`) + " "
            )
          }
          case "ReasoningDelta": {
            return output.delta
          }
          case "ReasoningEnd": {
            return "\n\n"
          }
          case "TextStart": {
            return prefix
          }
          case "TextDelta": {
            return output.delta
          }
          case "TextEnd": {
            return "\n\n"
          }
          case "ScriptStart": {
            return `${prefix}${chalkScriptHeading(`${scriptIcon} Executing script`)}\n\n`
          }
          case "ScriptDelta": {
            return chalk.dim(output.delta)
          }
          case "ScriptEnd": {
            return "\n\n"
          }
          case "ScriptOutput": {
            return `${prefix}${chalkScriptHeading(`${scriptIcon} Script output`)}\n\n${chalk.dim(truncate(output.output))}\n\n`
          }
          case "ErrorRetry": {
            return `${prefix}${chalk.red(`Error: ${output.error.reason._tag}. Retrying...`)}\n\n${chalk.dim(Cause.pretty(Cause.fail(output.error)))}\n\n`
          }
          case "Usage": {
            return `${prefix}${chalkInfoHeading(`${infoIcon} Usage:`)} ${numberFormat.format(output.contextTokens)} context / ${numberFormat.format(output.inputTokens)} input / ${numberFormat.format(output.outputTokens)} output\n\n`
          }
          case "ExecuteOutputCapped": {
            return `${prefix}${chalkInfoHeading(`${infoIcon} Output capped:`)} ${numberFormat.format(output.charsBefore)} chars reduced to ${numberFormat.format(output.charsAfter)}\n\n`
          }
          case "CompactionStarted": {
            return `${prefix}${chalkInfoHeading(`${infoIcon} Compacting context (${output.reason})...`)}\n\n`
          }
          case "CompactionEnded": {
            return `${prefix}${chalkInfoHeading(`${infoIcon} Context compacted (${output.reason}):`)} ~${numberFormat.format(output.tokensBefore)} tokens to ~${numberFormat.format(output.tokensAfter)}\n\n`
          }
          case "SessionRestarted": {
            return `${prefix}${chalkInfoHeading(`${infoIcon} Session restarted (${output.reason}):`)} ${numberFormat.format(output.contextTokens)} context tokens resent, ${numberFormat.format(output.cacheWrite)} cache write\n\n`
          }
          case "EnvironmentUpdated": {
            return `${prefix}${chalkInfoHeading(`${infoIcon} Environment update:`)}\n\n${chalk.dim(truncate(output.update))}\n\n`
          }
          case "JobComplete": {
            const exitCode =
              output.exitCode === undefined
                ? ""
                : ` (exit code ${output.exitCode})`
            return `${prefix}${chalkScriptHeading(`${scriptIcon} Background job ${output.id} ${output.status}${exitCode}`)}\n\n${chalk.dim(truncate(output.output))}\n\n`
          }
          case "HistoryAppended":
          case "HistoryReplaced": {
            return ""
          }
        }
      }),
      Stream.catchIf(
        (e): e is AgentFinished => Predicate.isTagged(e, "AgentFinished"),
        (finished) =>
          Stream.succeed(
            `\n${chalk.bold.green(`${doneIcon} Task complete:`)}\n\n${(finished as AgentFinished).summary}`,
          ),
        (e) => Stream.die(e),
      ),
    )
}

// Out-of-band updates stay live upstream; presentation waits for an open block.
const deferBlockOutput = <E, R>(stream: Stream.Stream<Output, E, R>) =>
  Stream.suspend(() => {
    let end: ReasoningEnd | TextEnd | ScriptEnd | undefined
    let pending: Array<Output> = []
    const flush = () => {
      const parts = pending
      pending = []
      return parts
    }
    const finish = () => {
      const parts = pending.length > 0 && end ? [end, ...flush()] : flush()
      end = undefined
      return Stream.fromIterable(parts)
    }
    return stream.pipe(
      Stream.map((output): Array<Output> => {
        const part = output._tag === "SubagentPart" ? output.part : output
        switch (part._tag) {
          case "ReasoningStart":
            end = new ReasoningEnd()
            break
          case "TextStart":
            end = new TextEnd()
            break
          case "ScriptStart":
            end = new ScriptEnd()
            break
          case "ReasoningEnd":
          case "TextEnd":
          case "ScriptEnd":
            end = undefined
            return [output, ...flush()]
          case "ReasoningDelta":
          case "TextDelta":
          case "ScriptDelta":
            break
          default:
            if (end) {
              pending.push(output)
              return []
            }
        }
        return [output]
      }),
      Stream.flattenIterable,
      Stream.catchCause((cause) =>
        finish().pipe(Stream.concat(Stream.failCause(cause))),
      ),
      Stream.concat(Stream.suspend(finish)),
    )
  })

const promptToString = (prompt: Prompt.Prompt): string => {
  let textParts: Array<string> = []
  for (const message of prompt.content) {
    if (message.role !== "user") continue
    let content = message.content
    for (const part of content) {
      if (part.type !== "text") continue
      textParts.push(part.text)
    }
  }
  return textParts.join("\n")
}

const numberFormat = new Intl.NumberFormat()

const chalkAgentHeading = chalk.bold.green
const chalkScriptHeading = chalk.bold.blue
const chalkSubagentHeading = chalk.bold.magenta
const chalkReasoningHeading = chalk.bold.yellow
const chalkInfoHeading = chalk.bold.cyan

const scriptIcon = "\u{f0bc1}"
const subagentIcon = "\u{ee0d} "
const thinkingIcon = "\u{f07f6}"
const doneIcon = "\u{eab2}"
const infoIcon = "\u{f05a}"

/**
 * @since 1.0.0
 * @category Muxer
 */
export class Muxer extends Context.Service<
  Muxer,
  {
    add<E, R>(
      agent: Stream.Stream<Output, AgentFinished | E, R>,
    ): Effect.Effect<void, never, R>
    readonly output: Stream.Stream<string>
  }
>()("clanka/OutputFormatter/Muxer") {}

/**
 * @since 1.0.0
 * @category Muxer
 */
export const layerMuxer = (formatter: OutputFormatter) =>
  Layer.effect(
    Muxer,
    Effect.gen(function* () {
      const scope = yield* Effect.scope
      const output = yield* PubSub.unbounded<string>()
      let agentCount = 0
      let currentAgentId: number | null = null
      const semaphore = Semaphore.makeUnsafe(1)

      return Muxer.of({
        add(stream) {
          const id = ++agentCount
          return stream.pipe(
            deferBlockOutput,
            Stream.tap(
              Effect.fnUntraced(function* (part_) {
                if (currentAgentId === null || id !== currentAgentId) {
                  yield* semaphore.take(1)
                }
                const part = part_._tag === "SubagentPart" ? part_.part : part_
                switch (part._tag) {
                  case "ReasoningStart":
                  case "TextStart":
                  case "ScriptStart": {
                    currentAgentId = id
                    break
                  }
                  case "ScriptDelta":
                  case "ReasoningDelta":
                  case "TextDelta": {
                    break
                  }
                  default: {
                    currentAgentId = null
                    break
                  }
                }
                if (id !== currentAgentId) {
                  yield* semaphore.release(1)
                }
              }),
            ),
            formatter,
            Stream.runIntoPubSub(output),
            Effect.onExit(() => {
              if (currentAgentId !== id) return Effect.void
              currentAgentId = null
              return semaphore.release(1)
            }),
            Effect.forkIn(scope),
            Effect.asVoid,
          )
        },
        output: Stream.fromPubSub(output),
      })
    }),
  )
