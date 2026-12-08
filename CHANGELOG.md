# clanka

## 0.30.0

### Minor Changes

- [#339](https://github.com/Effectful-Tech/clanka/pull/339) [`54d4faf`](https://github.com/Effectful-Tech/clanka/commit/54d4faf6ebab6fe2411fa7bbabc1535272f52a35) Thanks [@effect-bot](https://github.com/effect-bot)! - Emit model text as `TextStart`, `TextDelta`, and `TextEnd` output events separately from `ReasoningStart`, `ReasoningDelta`, and `ReasoningEnd`. A text or reasoning block that a model call leaves open, such as one cut short by an error before a retry, is now closed with its end event.

## 0.29.2

### Patch Changes

- [#337](https://github.com/Effectful-Tech/clanka/pull/337) [`520717d`](https://github.com/Effectful-Tech/clanka/commit/520717da42644260f8cb7cd1174482857abf99d7) Thanks [@effect-bot](https://github.com/effect-bot)! - Remove the unused host-process `uncaughtException` listener from local agent executors; script execution runs in dedicated worker threads that manage their own listeners.

## 0.29.1

### Patch Changes

- [#335](https://github.com/Effectful-Tech/clanka/pull/335) [`bc50254`](https://github.com/Effectful-Tech/clanka/commit/bc50254fbbbb5e5f074d8dc01247852c60289734) Thanks [@effect-bot](https://github.com/effect-bot)! - Unwrap `Result` values returned by `Yaml.parse` during agent skill frontmatter discovery so skills continue to load on newer Effect builds where `Yaml.parse` returns a `Result`.

## 0.29.0

### Minor Changes

- [#333](https://github.com/Effectful-Tech/clanka/pull/333) [`8cfb5bf`](https://github.com/Effectful-Tech/clanka/commit/8cfb5bf8335132e2ccea5c248cc8c8ac30fc302d) Thanks [@tim-smart](https://github.com/tim-smart)! - Add an `antigravity` provider that runs the Gemini, Claude and GPT-OSS models of a Google Antigravity subscription, signing in by pasting the authorization code from the browser.

## 0.28.3

### Patch Changes

- [`c434c81`](https://github.com/Effectful-Tech/clanka/commit/c434c81cfa0a093d3ed3a79ff171018e0f97a279) Thanks [@tim-smart](https://github.com/tim-smart)! - Require a custom description when starting a `bash` or `subagent` task and return it in task details. Tasks started by `run` use an empty description.

## 0.28.2

### Patch Changes

- [#330](https://github.com/Effectful-Tech/clanka/pull/330) [`d1b5d13`](https://github.com/Effectful-Tech/clanka/commit/d1b5d13da462d1172384619f3e499512d3164219) Thanks [@tim-smart](https://github.com/tim-smart)! - Expose TextEncoder and TextDecoder in scripts without adding type docs to the prompt.

## 0.28.1

### Patch Changes

- [#328](https://github.com/Effectful-Tech/clanka/pull/328) [`eb420e3`](https://github.com/Effectful-Tech/clanka/commit/eb420e301f6460d11e4f0caae4cb734113eb5236) Thanks [@tim-smart](https://github.com/tim-smart)! - Expose AbortSignal and AbortController in scripts, including timeout and combined signals for cancelling fetch requests.

## 0.28.0

### Minor Changes

- [#326](https://github.com/Effectful-Tech/clanka/pull/326) [`28d4058`](https://github.com/Effectful-Tech/clanka/commit/28d4058b060e79c8e289d393f815895d52f10b47) Thanks [@tim-smart](https://github.com/tim-smart)! - `McpServers.layer` takes an optional second argument that picks an OAuth provider for each HTTP server.

  The function receives the server's name and HTTP config, and returns an `OAuthClientProvider` from `@modelcontextprotocol/sdk/client/auth.js`, or `undefined`. The provider goes to the SDK transport as `authProvider`, which sends its token as a bearer token and calls it when the server answers 401. If the provider throws, for example from `redirectToAuthorization`, the server is `Failed` with that error, or the tool call fails with it. Static headers are still sent. Servers without a provider work as before.

## 0.27.0

### Minor Changes

- [#324](https://github.com/Effectful-Tech/clanka/pull/324) [`19d5c34`](https://github.com/Effectful-Tech/clanka/commit/19d5c34e3dec6bbcf976b9fb0fe2668690237d24) Thanks [@tim-smart](https://github.com/tim-smart)! - Remove semantic search and the tree-sitter dependencies.

  The CLI no longer accepts `--search` / `-s`, and agents no longer get a `search` script function. The `SemanticSearch` and `CodeChunker` modules are removed, along with `AgentToolsWithSearch` and `Capabilities.supportsSearch`. Use `AgentTools` in place of `AgentToolsWithSearch`. `rg`, `webSearch` and MCP `searchTools` are unchanged.

  `sqlite-vec`, `tree-sitter`, `tree-sitter-javascript` and `tree-sitter-typescript` are no longer dependencies, and `@effect/sql-sqlite-node` is no longer a peer dependency. Line breaks in displayed scripts now come from a small built-in scanner instead of tree-sitter.

## 0.26.1

### Patch Changes

- [#322](https://github.com/Effectful-Tech/clanka/pull/322) [`567c481`](https://github.com/Effectful-Tech/clanka/commit/567c481ff48af30bbab17feb925a94cab9bed60c) Thanks [@tim-smart](https://github.com/tim-smart)! - Prefix task IDs with `bash_` or `subagent_` so their type is visible in tool results and completion notifications. Numeric task IDs are no longer supported: custom executors must allocate sub-agent IDs as `subagent_<n>`, and both sides of an RPC executor must be upgraded together.

## 0.26.0

### Minor Changes

- [#320](https://github.com/Effectful-Tech/clanka/pull/320) [`52f8545`](https://github.com/Effectful-Tech/clanka/commit/52f85458a843e49f1f257b678ad225c0ad4f5ae4) Thanks [@tim-smart](https://github.com/tim-smart)! - Store an ACP session as the agent commits history instead of only when the prompt ends, so a process killed mid-prompt keeps the user's message and every completed response.

  `clanka acp` now keeps each session in an append-only file under `$XDG_CONFIG_HOME/clanka/sessions`. A commit appends one line with what it added, and the file is rewritten only when compaction replaces the history. A line cut short by a kill is ignored on load. Sessions stored by earlier versions are not loaded.

  `Acp.make` and `Acp.runStdio` now require an `AcpSessionStore` instead of a `KeyValueStore`. Provide `AcpSessionStore.layerFileSystem(directory)` for append-only files, or `AcpSessionStore.layerKeyValueStore` to store each session as one record in a `KeyValueStore`.

## 0.25.3

### Patch Changes

- [#318](https://github.com/Effectful-Tech/clanka/pull/318) [`5d37f53`](https://github.com/Effectful-Tech/clanka/commit/5d37f53f8f0415a94eb2d85ddf29f58ed43d3388) Thanks [@tim-smart](https://github.com/tim-smart)! - Add basic line breaks to displayed model-generated scripts without changing execution or model history. Preserve literals and comments, and leave scripts unchanged when they cannot be parsed.

## 0.25.2

### Patch Changes

- [`19ba330`](https://github.com/Effectful-Tech/clanka/commit/19ba330cb035cd13c5f3b02d0cc3f279007b91c0) Thanks [@tim-smart](https://github.com/tim-smart)! - tweak compaction prompt

## 0.25.1

### Patch Changes

- [`2a38fd1`](https://github.com/Effectful-Tech/clanka/commit/2a38fd1d8e6652c11d39357b0c07d3bbea94713b) Thanks [@tim-smart](https://github.com/tim-smart)! - tweak tools

## 0.25.0

### Minor Changes

- [#314](https://github.com/Effectful-Tech/clanka/pull/314) [`a6a1043`](https://github.com/Effectful-Tech/clanka/commit/a6a1043e5e41a0200041ac28ca497a52c8ec25f9) Thanks [@tim-smart](https://github.com/tim-smart)! - Add a string-only `run(command)` tool that returns bash output. Commands start in the foreground and move to the background after two minutes (or a shorter caller command limit), returning a still-running notice instead of a Task object.

## 0.24.5

### Patch Changes

- [`81a4000`](https://github.com/Effectful-Tech/clanka/commit/81a40004a9a362705c4e529fc74f4f13183166f2) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.24.4

### Patch Changes

- [#311](https://github.com/Effectful-Tech/clanka/pull/311) [`3912bc9`](https://github.com/Effectful-Tech/clanka/commit/3912bc98866c31e6e8192e6940d7a74b10121cb4) Thanks [@effect-bot](https://github.com/effect-bot)! - Include nested subagent token and cache usage in parent totals without double-counting or interrupting streamed reasoning and script output.

## 0.24.3

### Patch Changes

- [#309](https://github.com/Effectful-Tech/clanka/pull/309) [`66a76e8`](https://github.com/Effectful-Tech/clanka/commit/66a76e87b5f21ea101e3c61cb5b135ef940d356d) Thanks [@tim-smart](https://github.com/tim-smart)! - Treat Claude Agent 429 credential cooldown errors as retryable rate limits, including errors surfaced through Kiro.

## 0.24.2

### Patch Changes

- [#307](https://github.com/Effectful-Tech/clanka/pull/307) [`6e9f76f`](https://github.com/Effectful-Tech/clanka/commit/6e9f76fe56cc6e74d00482da8250f925a1419ddc) Thanks [@tim-smart](https://github.com/tim-smart)! - Return a background-running notice instead of partial output when bash or waitTasks times out. Actual output remains available through taskOutput.

## 0.24.1

### Patch Changes

- [`a99af0e`](https://github.com/Effectful-Tech/clanka/commit/a99af0e7c2cddf230d674dfdfb41441cbc28603a) Thanks [@tim-smart](https://github.com/tim-smart)! - disable source maps

## 0.24.0

### Minor Changes

- [#304](https://github.com/Effectful-Tech/clanka/pull/304) [`c499e58`](https://github.com/Effectful-Tech/clanka/commit/c499e585ac6ac991045999ee9ea72073e605f892) Thanks [@tim-smart](https://github.com/tim-smart)! - Add an `openai-compat` provider for OpenAI-compatible chat completions endpoints, such as a model proxy serving Kimi models. It uses `--api-url` and `--api-key`, sends the reasoning effort as `reasoning_effort`, caps compaction summaries with `max_tokens`, and lists the endpoint's `/models` in the model prompt and ACP model list. Model ids may now hold slashes in `--model` (e.g. `openai-compat/moonshotai/Kimi-K2-Instruct/high`) and colons in ACP ids.

## 0.23.2

### Patch Changes

- [#302](https://github.com/Effectful-Tech/clanka/pull/302) [`ecdc223`](https://github.com/Effectful-Tech/clanka/commit/ecdc223c50da1df9c91c666867cf90eb68719958) Thanks [@tim-smart](https://github.com/tim-smart)! - Show a `taskOutput(id)` call instead of inline output in background task completion messages. Task status and exit codes remain visible, and output is still available on request.

## 0.23.1

### Patch Changes

- [#300](https://github.com/Effectful-Tech/clanka/pull/300) [`2c4de47`](https://github.com/Effectful-Tech/clanka/commit/2c4de473566d1e2831b558ddd372d70bf30195c1) Thanks [@tim-smart](https://github.com/tim-smart)! - Save large bash output to a temporary file and return only a message with the file path. Default to a 30,000-character threshold, respect commandOutputChars overrides, and keep the file available until the executor closes.

## 0.23.0

### Minor Changes

- [#298](https://github.com/Effectful-Tech/clanka/pull/298) [`db2522e`](https://github.com/Effectful-Tech/clanka/commit/db2522e6645ef0733997205716317e24259cfcad) Thanks [@tim-smart](https://github.com/tim-smart)! - Rename the `delegate` tool to `subagent`. Update scripts, custom prompts, `excludeTools` entries and `agentTasks` handlers to use `subagent`; its options and task results are unchanged.
  The executor RPC request tag is now `Subagent` instead of `Delegate`, so update RPC clients and servers together.

## 0.22.6

### Patch Changes

- [`dbb347c`](https://github.com/Effectful-Tech/clanka/commit/dbb347c5cc9ad8059456eb2441fa67f87d50798d) Thanks [@tim-smart](https://github.com/tim-smart)! - Ensure `messageAgent` returns void at runtime and make `stopTask` return void consistently in the script API and local and RPC executors. Task state remains available through `taskOutput`.

## 0.22.5

### Patch Changes

- [#294](https://github.com/Effectful-Tech/clanka/pull/294) [`774e2a2`](https://github.com/Effectful-Tech/clanka/commit/774e2a27949cd698726b2f148e1ec494846bfaeb) Thanks [@tim-smart](https://github.com/tim-smart)! - Allow disabling the global Fetch API with `excludeTools: ["fetch"]` on the executor, or `--no-fetch` / `CLANKA_FETCH=false` in the CLI and ACP server. Fetch remains enabled by default.

## 0.22.4

### Patch Changes

- [`68ca25f`](https://github.com/Effectful-Tech/clanka/commit/68ca25f33a68ae3ab0bd4de5f7b128f5e3d5c365) Thanks [@tim-smart](https://github.com/tim-smart)! - remove console.log

## 0.22.3

### Patch Changes

- [#291](https://github.com/Effectful-Tech/clanka/pull/291) [`5e29bc6`](https://github.com/Effectful-Tech/clanka/commit/5e29bc6c3525478c0f620623277eaa1908d78b6d) Thanks [@tim-smart](https://github.com/tim-smart)! - Run threshold compaction in the background, so a resumed session no longer waits for the summary before its first output. A compaction times out only when the summarizer goes quiet, and one that fails is not retried with the same input until a few model calls later. Without `--summarizer-model`, the summarizer runs on its own copy of the session model, so a summary can finish after the prompt that started it. `clanka acp` reports compaction progress as thought chunks.

## 0.22.2

### Patch Changes

- [#288](https://github.com/Effectful-Tech/clanka/pull/288) [`f542ecf`](https://github.com/Effectful-Tech/clanka/commit/f542ecf7291fab5db1f4b9a7aa02de6e95148d8b) Thanks [@tim-smart](https://github.com/tim-smart)! - Raise the default compaction threshold from 160k to 200k tokens, so long sessions compact less often

## 0.22.1

### Patch Changes

- [#286](https://github.com/Effectful-Tech/clanka/pull/286) [`82499e0`](https://github.com/Effectful-Tech/clanka/commit/82499e06aecdfa841207005f0415b51542afa4e3) Thanks [@effect-bot](https://github.com/effect-bot)! - Preserve the trailing newline and line endings when `readFile` returns a whole file without line numbers

## 0.22.0

### Minor Changes

- [#282](https://github.com/Effectful-Tech/clanka/pull/282) [`d99b30e`](https://github.com/Effectful-Tech/clanka/commit/d99b30e9198e10ff9a094de1d880fd25611109f3) Thanks [@effect-bot](https://github.com/effect-bot)! - Background bash commands and sub-agents are now both tasks. `bash` and `delegate` return a `Task` (`id`, `kind`, `status`, `description`, `output`, `exitCode?`), and the shared `taskOutput`, `waitTasks`, `stopTask` and `listTasks` functions work on either kind. `bash` keeps the behaviour of 0.21.0: it always returns a task, and a failing foreground command rejects.

  `waitTasks({ ids, timeoutMs? })` waits for tasks of either kind and replaces `waitJob`. The timeout covers the whole call; it defaults to the `bash` command timeout (10 minutes unless the caller sets one), which is also its maximum. Tasks still running when it passes come back as `"running"` and keep going, sub-agents included. Results are reported only when the whole batch returns, so a script stopped while it waits loses nothing: the tasks that ended are still pushed. `messageAgent` stays for sub-agents. Ended tasks are pushed to the model as one `<task id="…" kind="…" status="…">` message, unless a task function already returned their final state.

  Every task ID now comes from one counter per executor, and a task is only visible to the agent that started it: `ExecuteOptions.agentId` and the `agentId` key of the `execute` RPC name that agent. The status `cancelled` is now `stopped`; the `SubagentComplete` output event keeps `cancelled`.

  Breaking changes:

  - The script functions `jobOutput`, `waitJob`, `stopJob`, `waitAgents`, `stopAgent` and `listAgents` are removed, along with their `excludeTools` names. A wait on sub-agents is now bounded, where `waitAgents()` waited without limit. Leaving out `delegate` leaves out `messageAgent`, and leaving out both `delegate` and `bash` leaves out the task functions.
  - `AgentTools`: `Task`, `TaskKind`, `TaskStatus`, `AgentTasks`, `AgentTaskExecutor`, `agentTasksUnavailable`, `TaskHandle`, `TaskWatcher` and `TaskOwner` replace `BashJob`, `BashJobStatus`, `SubagentStatus`, `SubagentResult`, `DelegateResult`, `SubagentInfo`, `Subagents`, `SubagentExecutor`, `subagentsUnavailable`, `BackgroundJob` and `JobWatcher`.
  - `AgentExecutor`: `ExecuteOptions.agentTasks` replaces `subagents`, its `delegate` receives the task `id`, and its `waitTasks` receives the time left as `timeoutMs`; `ExecuteOptions.onTask` replaces `onJob`; `Capabilities.taskPushes` replaces `jobPushes`. The RPC protocol changes to match, so clients and executor servers must be upgraded together.

## 0.21.0

### Minor Changes

- [#283](https://github.com/Effectful-Tech/clanka/pull/283) [`e5d325e`](https://github.com/Effectful-Tech/clanka/commit/e5d325e268205f43171d8bc09df17706087bbf65) Thanks [@effect-bot](https://github.com/effect-bot)! - `bash` now returns a task, `{ id, status, exitCode?, output }`, instead of a string. It's the same shape `jobOutput` and `stopJob` return. A foreground command that succeeds returns `"completed"`. One that exits with a non-zero code still rejects, as before. A background command, or one still running at its timeout, is returned as `"running"`, and if it later fails it's reported as `"failed"` with its `exitCode`. Every command gets a job id. A command that `bash` returns finished is not pushed as a `<job>` message. Scripts that read the string result should read `output` instead.

  The new `waitJob({ id, timeoutMs? })` tool waits for a job and returns its task. The timeout defaults to the `bash` command timeout (10 minutes unless the caller sets one), which is also its maximum. When the wait times out, the task comes back as `"running"` and the command keeps going. Leaving out `bash` also leaves out `waitJob`.

## 0.20.0

### Minor Changes

- [#280](https://github.com/Effectful-Tech/clanka/pull/280) [`ec14001`](https://github.com/Effectful-Tech/clanka/commit/ec140010ce7c2a750a636311975d793ee9fcf461) Thanks [@tim-smart](https://github.com/tim-smart)! - Tell the model when a background bash job ends. Before its next call the agent gets a `<job id="…" status="…" exitCode="…">` message with the job's output. A job already reported by `stopJob`, or by a `jobOutput` call that returned its final status, is not pushed. A running job does not keep a conversation-mode run alive. Agent output has a new `JobComplete` event, which `clanka acp` reports as a finished tool call. A job that ends between prompts is reported when the next prompt starts.

  Executors report support through the new `Capabilities.jobPushes` flag. With an executor or executor server from before job pushes, the flag is `false` and the model is told to poll with `jobOutput` as before. Clients ask for job updates with the optional `watchJobs` key of the `execute` RPC, so older clients never receive parts they cannot decode.

## 0.19.1

### Patch Changes

- [#278](https://github.com/Effectful-Tech/clanka/pull/278) [`5ea58c3`](https://github.com/Effectful-Tech/clanka/commit/5ea58c333edd983ecc242af1d45a4cc20f707971) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix bash and gh tool calls being interrupted in `clanka acp` sessions. The session's executor is now built in the session scope, so the scope its commands run in stays open.

## 0.19.0

### Minor Changes

- [#276](https://github.com/Effectful-Tech/clanka/pull/276) [`6657234`](https://github.com/Effectful-Tech/clanka/commit/6657234d37c4a1f967111b65f2c8944b366b90ea) Thanks [@effect-bot](https://github.com/effect-bot)! - The `bash` tool can run commands in the background.

## 0.18.2

### Patch Changes

- [#274](https://github.com/Effectful-Tech/clanka/pull/274) [`297cdb7`](https://github.com/Effectful-Tech/clanka/commit/297cdb78bb626e35da0b6364393f68a2a8c2717f) Thanks [@tim-smart](https://github.com/tim-smart)! - `executeUnsafe` on the RPC executor now accepts `undefined` params and params with `undefined` properties, instead of dying with a schema validation error.

## 0.18.1

### Patch Changes

- [#272](https://github.com/Effectful-Tech/clanka/pull/272) [`d403a5a`](https://github.com/Effectful-Tech/clanka/commit/d403a5aaaa6d4b7169a18c1b8490f9187a0912a8) Thanks [@tim-smart](https://github.com/tim-smart)! - The `writeFile` tool now accepts `Uint8Array` content and writes it to the file as raw bytes, including when called through `executeUnsafe` on the RPC executor.

## 0.18.0

### Minor Changes

- [#271](https://github.com/Effectful-Tech/clanka/pull/271) [`2620f67`](https://github.com/Effectful-Tech/clanka/commit/2620f67069c48d86f02ecc023e4101a09837661d) Thanks [@tim-smart](https://github.com/tim-smart)! - Codex requests now send a `prompt_cache_key` per model, and a `SessionRestarted` output part reports when the Claude provider had to resend the whole history and what that cost. Steering a Claude agent no longer restarts its Claude Code session.

- [#270](https://github.com/Effectful-Tech/clanka/pull/270) [`9142d5c`](https://github.com/Effectful-Tech/clanka/commit/9142d5c5bb1b987d62856b2e6ca59bd5b6a6fef5) Thanks [@tim-smart](https://github.com/tim-smart)! - Compact earlier, at 160k tokens by default, through the new `thresholdTokens` compaction option. The CLI and `clanka acp` take `--compaction-threshold` (or `CLANKA_COMPACTION_THRESHOLD`).

  Sub-agents and the compaction summarizer can run on a different model than the agent with `--subagent-model` and `--summarizer-model` (or `CLANKA_SUBAGENT_MODEL` and `CLANKA_SUMMARIZER_MODEL`). Library users can provide `Compaction.layerSummarizerModel`, and pass the models to `ModelLayer.make` and `ModelLayer.makeAcp`.

### Patch Changes

- [#271](https://github.com/Effectful-Tech/clanka/pull/271) [`2620f67`](https://github.com/Effectful-Tech/clanka/commit/2620f67069c48d86f02ecc023e4101a09837661d) Thanks [@tim-smart](https://github.com/tim-smart)! - Simplify the session restart reporting and Codex prompt cache key internals. No behaviour change. Providers can now use `AgentModelConfig.optionKeys` to split the shared agent options from their own model config.

- [#266](https://github.com/Effectful-Tech/clanka/pull/266) [`4c6cf3d`](https://github.com/Effectful-Tech/clanka/commit/4c6cf3d29ebf54fb44c37c1bb84ff8ca9c8eabb0) Thanks [@tim-smart](https://github.com/tim-smart)! - Use fewer tokens on script output: `console.log` prints arrays and objects on one line, and the system prompt asks the model to print only what it needs

## 0.17.3

### Patch Changes

- [#264](https://github.com/Effectful-Tech/clanka/pull/264) [`88f8a3f`](https://github.com/Effectful-Tech/clanka/commit/88f8a3f873eb893e00a3f82d00aca8bbe46c9ac5) Thanks [@tim-smart](https://github.com/tim-smart)! - ClaudeAgent: don't fail the step when Claude Code answers a clanka tool call itself

## 0.17.2

### Patch Changes

- [#260](https://github.com/Effectful-Tech/clanka/pull/260) [`db205e4`](https://github.com/Effectful-Tech/clanka/commit/db205e46c1d67ec8d85e8f864a4fb80f382b70c3) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix the `claude` provider stalling into a turn timeout when the model makes several `execute` calls in one message

- [#263](https://github.com/Effectful-Tech/clanka/pull/263) [`71c9b82`](https://github.com/Effectful-Tech/clanka/commit/71c9b82fea91044fb2fc33c46719ee9994989759) Thanks [@tim-smart](https://github.com/tim-smart)! - Log Claude Code's API retries at debug level in the `claude` provider

- [#261](https://github.com/Effectful-Tech/clanka/pull/261) [`0c948ed`](https://github.com/Effectful-Tech/clanka/commit/0c948edea01be0bb449b9dbd242cad9016def0ab) Thanks [@tim-smart](https://github.com/tim-smart)! - Give each sub-agent its own Claude Agent session, so sub-agents no longer close the main agent's Claude Code process and stall it into a turn timeout

## 0.17.1

### Patch Changes

- [`d136fb5`](https://github.com/Effectful-Tech/clanka/commit/d136fb52fb199ad696d35003f2b1adfd5d09917c) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.17.0

### Minor Changes

- [#257](https://github.com/Effectful-Tech/clanka/pull/257) [`a71204a`](https://github.com/Effectful-Tech/clanka/commit/a71204af6fb632ded7286691341828269ef16ce7) Thanks [@tim-smart](https://github.com/tim-smart)! - Add a `claude` provider that runs models through the Claude Agent SDK and your locally installed Claude Code

### Patch Changes

- [#257](https://github.com/Effectful-Tech/clanka/pull/257) [`a71204a`](https://github.com/Effectful-Tech/clanka/commit/a71204af6fb632ded7286691341828269ef16ce7) Thanks [@tim-smart](https://github.com/tim-smart)! - Cap the models.dev catalog at 10 models per provider instead of 10 overall, so Claude models such as Opus and Fable are no longer crowded out of the model selector.

## 0.16.1

### Patch Changes

- [#255](https://github.com/Effectful-Tech/clanka/pull/255) [`ee04f03`](https://github.com/Effectful-Tech/clanka/commit/ee04f03f7f57cb46dee1be7adea9f124b843964c) Thanks [@tim-smart](https://github.com/tim-smart)! - Sort the models.dev catalog by newest release date, then alphabetically by name, and keep only the top 10 models.

## 0.16.0

### Minor Changes

- [#253](https://github.com/Effectful-Tech/clanka/pull/253) [`56f257f`](https://github.com/Effectful-Tech/clanka/commit/56f257f825b1c8ca0efbdf6887816d88208b9bea) Thanks [@tim-smart](https://github.com/tim-smart)! - Add `CLANKA_REASONING` to set the default reasoning effort for `clanka acp`, and make the effort in `acp --model` optional

## 0.15.1

### Patch Changes

- [`61ae251`](https://github.com/Effectful-Tech/clanka/commit/61ae251ea8ffe97df5f1c6f697f864037038585a) Thanks [@tim-smart](https://github.com/tim-smart)! - fix flag

## 0.15.0

### Minor Changes

- [#248](https://github.com/Effectful-Tech/clanka/pull/248) [`d8d6acf`](https://github.com/Effectful-Tech/clanka/commit/d8d6acf4f681128b53723b6751059b819709ba07) Thanks [@tim-smart](https://github.com/tim-smart)! - Support running as kiro-cli: a `_session/steer` ACP method, skills from `.kiro/skills`, a top-level `--reported-version` flag, and `acp --trust-all-tools`

## 0.14.0

### Minor Changes

- [#246](https://github.com/Effectful-Tech/clanka/pull/246) [`f8b765d`](https://github.com/Effectful-Tech/clanka/commit/f8b765dac2c776d53bae1ac58dcea37bd0fbd127) Thanks [@tim-smart](https://github.com/tim-smart)! - Add OpenAI fast mode (the `priority` service tier) with a `--fast` flag, and a `fast_mode` ACP session config option for OpenAI models

## 0.13.2

### Patch Changes

- [#244](https://github.com/Effectful-Tech/clanka/pull/244) [`b9446f8`](https://github.com/Effectful-Tech/clanka/commit/b9446f838cb68b75ab6ea81b01d78a6f7edbd945) Thanks [@tim-smart](https://github.com/tim-smart)! - Turn off conversation mode for the `acp` server, so ACP sessions run until the agent calls `taskComplete`

## 0.13.1

### Patch Changes

- [#242](https://github.com/Effectful-Tech/clanka/pull/242) [`7895325`](https://github.com/Effectful-Tech/clanka/commit/7895325116d0dc405765170a2f0fcf1a339e69c7) Thanks [@tim-smart](https://github.com/tim-smart)! - `clanka acp` returns the session's `configOptions` from `session/set_model`, as `session/set_config_option` already does. ACP clients that read the thought level catalog from that response, instead of waiting for a session update, now see it after switching models.

## 0.13.0

### Minor Changes

- [#240](https://github.com/Effectful-Tech/clanka/pull/240) [`4f79dfa`](https://github.com/Effectful-Tech/clanka/commit/4f79dfad85b42f48fc9c546b37990e899130bd22) Thanks [@effect-bot](https://github.com/effect-bot)! - Build the model list from models.dev. A new `ModelsRepo` service lists the chat models clanka can run, and `ModelsRepo.layerModelsDev` fetches them from `https://models.dev/api.json`, caching the catalog in the `KeyValueStore` for 24 hours. `clanka` without `--model` now offers a searchable model picker and a reasoning effort picker, and `clanka acp` advertises the catalog in `availableModels`.

  `Codex`, `Xai` and `Copilot` models accept `reasoning: null` to send no reasoning options, which the CLI and `clanka acp` use for catalog models that list no efforts. Omitting `reasoning` keeps the default effort. `clanka acp` runs a catalog model at its supported effort nearest the session thought level, preferring the higher one on a tie, when the model does not support that level.

## 0.12.3

### Patch Changes

- [#238](https://github.com/Effectful-Tech/clanka/pull/238) [`cd4af72`](https://github.com/Effectful-Tech/clanka/commit/cd4af7270dc65c411c5aca74f8d76bb58fb0d6c6) Thanks [@tim-smart](https://github.com/tim-smart)! - Start another model turn when a conversation-mode response finishes with no text and no tool call, instead of retrying it as an error until `RetriesExhausted`. Responses that fail or stop before they finish are still retried.

## 0.12.2

### Patch Changes

- [#236](https://github.com/Effectful-Tech/clanka/pull/236) [`9999f7b`](https://github.com/Effectful-Tech/clanka/commit/9999f7b089e68bcb8173c3c1ea0d19df530bb69f) Thanks [@tim-smart](https://github.com/tim-smart)! - Retry model responses that failed without making a tool call, or that would end a conversation-mode turn with no text and no tool call, instead of ending the turn with an empty answer. Retries use the existing `MaxRetries` limit. A failed response that made a tool call keeps the call and its result, and the turn continues.

## 0.12.1

### Patch Changes

- [#234](https://github.com/Effectful-Tech/clanka/pull/234) [`95b680b`](https://github.com/Effectful-Tech/clanka/commit/95b680ba49426a39e121278ff0b1d47b44c831e2) Thanks [@tim-smart](https://github.com/tim-smart)! - Log a warning to stderr when the ACP server stops with prompts still running, naming their session ids.

## 0.12.0

### Minor Changes

- [#232](https://github.com/Effectful-Tech/clanka/pull/232) [`4b5c830`](https://github.com/Effectful-Tech/clanka/commit/4b5c83000df6a2bcd0cfc16427cebd4f7de1cfef) Thanks [@tim-smart](https://github.com/tim-smart)! - Add MCP client support. An Agent given `McpServers.layer` can call MCP tools over stdio or streamable HTTP from scripts as `mcp.<server>.<tool>(…)` and find their types with `searchTools`, which lists a server's tools or searches all servers by keyword. The CLI reads servers from `~/.config/clanka/mcp.json`, `.mcp.json` and `--mcp-config` (disable with `--no-mcp` or `CLANKA_MCP=false`), and `clanka acp` accepts `mcpServers` and `session/close`.

## 0.11.0

### Minor Changes

- [#230](https://github.com/Effectful-Tech/clanka/pull/230) [`0e450d4`](https://github.com/Effectful-Tech/clanka/commit/0e450d4e1acf1f22ef8c6e50fa2ba18ce7cba20a) Thanks [@tim-smart](https://github.com/tim-smart)! - Support OpenAI API keys and custom API base URLs in the CLI and ACP server via --api-key / --api-url or CLANKA_OPENAI_API_KEY / CLANKA_OPENAI_API_URL, independently of semantic search configuration.

## 0.10.1

### Patch Changes

- [#226](https://github.com/Effectful-Tech/clanka/pull/226) [`be5877a`](https://github.com/Effectful-Tech/clanka/commit/be5877aca9d6457d9d2f9689443133c38df50c7b) Thanks [@tim-smart](https://github.com/tim-smart)! - Add a `lineNumbers` option to the `readFile` tool, enabled by default. Text output uses original file line numbers; set `lineNumbers: false` to return unnumbered text.

## 0.10.0

### Minor Changes

- [#224](https://github.com/Effectful-Tech/clanka/pull/224) [`5d2f92a`](https://github.com/Effectful-Tech/clanka/commit/5d2f92a582cdb9999bf94a51b130ab9376087b5a) Thanks [@tim-smart](https://github.com/tim-smart)! - Send AGENTS.md files and skills to the model when an agent changes directory, without changing the system prompt.

- [#223](https://github.com/Effectful-Tech/clanka/pull/223) [`0d90248`](https://github.com/Effectful-Tech/clanka/commit/0d9024899b31468a9983c2284b28cba8513a89ce) Thanks [@tim-smart](https://github.com/tim-smart)! - Give every agent its own working directory.

  Before, `changeDirectory` changed one directory shared by the whole executor. Concurrent sub-agents, and every session served by one `layerRpcServer`, could resolve paths against each other's directory.

### Patch Changes

- [#221](https://github.com/Effectful-Tech/clanka/pull/221) [`6542b3b`](https://github.com/Effectful-Tech/clanka/commit/6542b3b21e25cc7520035548010ae1e2d9de05b3) Thanks [@tim-smart](https://github.com/tim-smart)! - Emit the required ACP usage_update used and size fields alongside the unchanged usage object, fixing protocol decoding failures in clients such as T3 Code.

## 0.9.0

### Minor Changes

- [#217](https://github.com/Effectful-Tech/clanka/pull/217) [`ec06ce2`](https://github.com/Effectful-Tech/clanka/commit/ec06ce2f8400a7ff8073bbd15bb2e2915e356545) Thanks [@tim-smart](https://github.com/tim-smart)! - Add background sub-agents. `delegate({ prompt, background: true })` returns straight away with an agent ID while the sub-agent keeps working, and its result is pushed to the parent as a `<subagent id="..." status="...">` message before the next model call. New script functions `waitAgents`, `messageAgent`, `stopAgent` and `listAgents` manage an agent's own children. Sub-agents are scoped to the parent's run, and `taskComplete` fails while children are still running.

  Breaking changes:

  - `delegate` now takes an options object and returns `{ id, status, output }`. A bare string is rejected, so custom `system` prompts or skills that show `delegate("...")` need updating to `delegate({ prompt: "..." })` and read `.output`.
  - `AgentExecutor.execute` takes `subagents` instead of `onSubagent`, and `onTaskComplete` may fail with a message. The `SubagentExecutor` service now provides the `Subagents` interface.
  - The executor RPC protocol replaced the `Subagent` / `subagentOutput` pair and the `TaskComplete` event with a `Request` event and a `respond` RPC. Client and server must be upgraded together.

- [#220](https://github.com/Effectful-Tech/clanka/pull/220) [`9d0da00`](https://github.com/Effectful-Tech/clanka/commit/9d0da00532d91d471102d13f6191a7978992914e) Thanks [@tim-smart](https://github.com/tim-smart)! - Let callers choose what the model is offered, and add loop-side tools.

  - `AgentExecutor.layerLocal`, `AgentExecutor.layerRpcServer` and `Agent.layerLocal` take `excludeTools` to leave out built-in tools. A left-out tool is not in the sandbox, the type declarations or the system prompt. Leaving out `delegate` also leaves out `waitAgents`, `messageAgent`, `stopAgent` and `listAgents`.
  - `Agent.makeWith` and `Agent.layerWith` take `instructions` (replace or remove the executor's `AGENTS.md`), `skills` (caller-supplied skills, read with a loop-side `readSkill` function) and `loopTools`, an Effect `Toolkit` whose handlers run next to the Agent. Calls are decoded against the tool's schema before the handler runs, and a handler failure rejects the script's call with its message. In RPC mode the call travels from the executor to the loop over the existing `Request` / `respond` pair.
  - `SubagentModel` is optional. Without it, sub-agents run on the parent's model.
  - `Capabilities` gains `tools`, the names of the functions the executor offers.

  `Agent.make`, `Agent.layer`, the CLI and ACP keep today's behaviour. The executor RPC protocol gains a required `Capabilities.tools` field, an `execute` `loopTools` field and an `AgentRequest.LoopTool` request, so the executor's client and server must be upgraded together.

- [#219](https://github.com/Effectful-Tech/clanka/pull/219) [`bf47f3f`](https://github.com/Effectful-Tech/clanka/commit/bf47f3f5828c04510ea9fd4f1997b4b033702ea6) Thanks [@tim-smart](https://github.com/tim-smart)! - - Add `Agent.MaxRetries` and typed `RetriesExhausted` failures. Retries now default to 20 instead of unlimited.
  - Add executor `limits` for bash/gh command time, whole-script time (including busy JavaScript), and retained command output. Defaults stay unchanged: bash has a 10-minute limit; gh, whole scripts, and retained output are unlimited. The bash description now reflects the configured limit.
  - Emit `HistoryAppended` and `HistoryReplaced` from `send` so consumers can rebuild history across compaction. Exhaustive `Output` handlers need cases for both events.

## 0.8.6

### Patch Changes

- [#215](https://github.com/Effectful-Tech/clanka/pull/215) [`677d9ac`](https://github.com/Effectful-Tech/clanka/commit/677d9ac1ad2af2e18815e37181bdbc384028ced1) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect to 4.0.4

## 0.8.5

### Patch Changes

- [`2e89de6`](https://github.com/Effectful-Tech/clanka/commit/2e89de6d49838f4b5e960bd58bb37fdb94b0c425) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

- [`2e89de6`](https://github.com/Effectful-Tech/clanka/commit/2e89de6d49838f4b5e960bd58bb37fdb94b0c425) Thanks [@tim-smart](https://github.com/tim-smart)! - lift default bash timeout

## 0.8.4

### Patch Changes

- [#212](https://github.com/Effectful-Tech/clanka/pull/212) [`d714957`](https://github.com/Effectful-Tech/clanka/commit/d7149577c4d3ef96cded4b204bbfea5e2cebc8e7) Thanks [@tim-smart](https://github.com/tim-smart)! - Upgrade Effect and its companion packages to 4.0.0 and require stable Effect 4 peers.

- [#211](https://github.com/Effectful-Tech/clanka/pull/211) [`4c58d3a`](https://github.com/Effectful-Tech/clanka/commit/4c58d3a1fe25f416f433e4b556c0f10f36b239f4) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix RPC subagent ID collisions across concurrent execute streams, including nested delegation, by allocating IDs from a server-wide counter.

## 0.8.3

### Patch Changes

- [#209](https://github.com/Effectful-Tech/clanka/pull/209) [`3fd8cde`](https://github.com/Effectful-Tech/clanka/commit/3fd8cde2c2252bc713ea374cfe56be881252ce9f) Thanks [@tim-smart](https://github.com/tim-smart)! - Report cached reads and writes as separate ACP usage buckets, excluding both from uncached input tokens.

## 0.8.2

### Patch Changes

- [`72d86af`](https://github.com/Effectful-Tech/clanka/commit/72d86af3789928816bd52a8b32dab0abe142e848) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.8.1

### Patch Changes

- [`80ab4e6`](https://github.com/Effectful-Tech/clanka/commit/80ab4e6329fd5b1331a104537288f473c7cd434f) Thanks [@tim-smart](https://github.com/tim-smart)! - Support xAI WebSocket mode

## 0.8.0

### Minor Changes

- [#205](https://github.com/Effectful-Tech/clanka/pull/205) [`0dcf681`](https://github.com/Effectful-Tech/clanka/commit/0dcf6812d250ecb437c75f953ae9250e903978a8) Thanks [@tim-smart](https://github.com/tim-smart)! - Report cumulative cache read and write tokens on usage events and the ACP usage extension. `Usage` now requires both fields.

  Those counts are included in `inputTokens`, not added to them. Zero does not distinguish an unreported value from no cache activity.

## 0.7.7

### Patch Changes

- [#202](https://github.com/Effectful-Tech/clanka/pull/202) [`4f79755`](https://github.com/Effectful-Tech/clanka/commit/4f79755247f0e41fa84a48d9eb84924e50d2a2d7) Thanks [@tim-smart](https://github.com/tim-smart)! - Report ACP models as canonical `provider:model` IDs and expose reasoning effort through the `thought_level` config option.

- [#203](https://github.com/Effectful-Tech/clanka/pull/203) [`5daae65`](https://github.com/Effectful-Tech/clanka/commit/5daae656cb3d7ca22c835ba32b9fb0734bedb420) Thanks [@tim-smart](https://github.com/tim-smart)! - Allow `rg` wildcard glob searches that name a directory to retry with ignored and hidden files when the normal search returns no matches. The fallback is skipped when the normal search finds any matches, so partial results can omit matching files from ignored directories.

## 0.7.6

### Patch Changes

- [#200](https://github.com/Effectful-Tech/clanka/pull/200) [`da54155`](https://github.com/Effectful-Tech/clanka/commit/da541551f1080ed98c1f024ebc9667530c415a3f) Thanks [@tim-smart](https://github.com/tim-smart)! - Remove the todo list tools from the agent toolkit.

## 0.7.5

### Patch Changes

- [#198](https://github.com/Effectful-Tech/clanka/pull/198) [`284d181`](https://github.com/Effectful-Tech/clanka/commit/284d181612435e583989c8856b2f96e94354d827) Thanks [@tim-smart](https://github.com/tim-smart)! - Start the CLI with V8's `--optimize-for-size`, which favours a smaller heap over compiler throughput and cuts idle resident memory by roughly 8 to 15 MB.

## 0.7.4

### Patch Changes

- [#196](https://github.com/Effectful-Tech/clanka/pull/196) [`78e0444`](https://github.com/Effectful-Tech/clanka/commit/78e04440ecf1bc36e3b3c03c1659299cabaa4b79) Thanks [@tim-smart](https://github.com/tim-smart)! - Reduce resident memory by using Node's http client and global WebSocket instead of undici and ws, loading turndown, glob and the output formatter on first use, and emitting a comment-free ASCII-only CLI bundle.

## 0.7.3

### Patch Changes

- [#194](https://github.com/Effectful-Tech/clanka/pull/194) [`d0d7bba`](https://github.com/Effectful-Tech/clanka/commit/d0d7bbafd9560c3161fe8dc98e1710a18ff2df84) Thanks [@tim-smart](https://github.com/tim-smart)! - Reject non-string taskComplete arguments with a recoverable tool error instead of crashing the session.

## 0.7.2

### Patch Changes

- [#191](https://github.com/Effectful-Tech/clanka/pull/191) [`733973a`](https://github.com/Effectful-Tech/clanka/commit/733973a8a466e71170222ea1c04f85d988c49cc4) Thanks [@tim-smart](https://github.com/tim-smart)! - Reduce startup memory by loading MCP on the first web search and Photon on the first image preparation, and avoid root barrel imports in the CLI and output formatter.

- [#191](https://github.com/Effectful-Tech/clanka/pull/191) [`733973a`](https://github.com/Effectful-Tech/clanka/commit/733973a8a466e71170222ea1c04f85d988c49cc4) Thanks [@tim-smart](https://github.com/tim-smart)! - Bundle the CLI to reduce startup memory and time while preserving lazy feature loading, sourcemaps, and existing library outputs.

- [#190](https://github.com/Effectful-Tech/clanka/pull/190) [`fdb6ca9`](https://github.com/Effectful-Tech/clanka/commit/fdb6ca95d2d760b72bff1365e3e11d05dc3fe28d) Thanks [@tim-smart](https://github.com/tim-smart)! - Estimate image tokens without serializing image payloads, preventing binary and reloaded base64 images from triggering unnecessary context compaction or tail trimming.

## 0.7.1

### Patch Changes

- [`36bc096`](https://github.com/Effectful-Tech/clanka/commit/36bc096da08232958b39f73539a8237f4c25bfe9) Thanks [@tim-smart](https://github.com/tim-smart)! - Enforce the configured chunk character limit for oversized individual lines in both AST and fallback chunking. Split long lines without discarding content, retaining their source line numbers and metadata.

## 0.7.0

### Minor Changes

- [#186](https://github.com/Effectful-Tech/clanka/pull/186) [`08b1c6b`](https://github.com/Effectful-Tech/clanka/commit/08b1c6b9ac90bf504ea74f9c56e812e344caf6e9) Thanks [@tim-smart](https://github.com/tim-smart)! - Add the xAI provider with lazy SuperGrok device login, token refresh, and HTTP Responses support. Expose Xai to library users and support xai model selection in the interactive CLI and ACP.

## 0.6.2

### Patch Changes

- [#184](https://github.com/Effectful-Tech/clanka/pull/184) [`6494323`](https://github.com/Effectful-Tech/clanka/commit/6494323e25306962b4fef44dcaf4b77c39c81637) Thanks [@tim-smart](https://github.com/tim-smart)! - Connect to Exa on the first web search instead of during startup, reusing the connection for subsequent searches.

## 0.6.1

### Patch Changes

- [#182](https://github.com/Effectful-Tech/clanka/pull/182) [`eaf6f6d`](https://github.com/Effectful-Tech/clanka/commit/eaf6f6d110ad85a55639c1886f9c92fc54f2bc6b) Thanks [@tim-smart](https://github.com/tim-smart)! - Use the package.json version for the CLI and ACP agent metadata instead of a hardcoded version.

## 0.6.0

### Minor Changes

- [#180](https://github.com/Effectful-Tech/clanka/pull/180) [`b4c3749`](https://github.com/Effectful-Tech/clanka/commit/b4c3749b3699bbaca2e21473a474a725efaa8959) Thanks [@tim-smart](https://github.com/tim-smart)! - Add image vision to ACP prompts and `readFile`.

  - ACP always advertises `promptCapabilities.image`. `session/prompt` accepts `image` blocks, `resource_link` blocks with an image mime type (`https:` fetched, `file:` read only when it resolves inside the session directory, symlinks included), and `resource` blocks with an image `blob`. Images become prompt file parts instead of being flattened to text, and persist with the session.
  - `readFile` on a png/jpeg/gif/webp attaches the image to the next model turn and returns `Image attached: <name>` to the script. Line ranges on images are an error; `.svg` is still text. The RPC executor carries images to the Agent.
  - Every image goes through the same limits (2000x2000, 5MB base64): in-limit images pass through, larger ones are resized with Photon and re-encoded, still-too-large ones are rejected.
  - `AgentModelConfig.supportsImages: false` strips images for models known not to take them; otherwise a provider rejection of image input is retried once without images. A `[image: <name> omitted]` note always marks the omission.
  - Compaction never sends image bytes to the summarizer; subagent prompts never carry image bytes.

## 0.5.2

### Patch Changes

- [#178](https://github.com/Effectful-Tech/clanka/pull/178) [`ab31aac`](https://github.com/Effectful-Tech/clanka/commit/ab31aac0e18032140c331228b7e9bea55061473c) Thanks [@tim-smart](https://github.com/tim-smart)! - Align ACP execute and subagent payloads with Hermes clients so scripts render as terminal commands, stdout stays plain text, and subagents appear as delegated tasks.

## 0.5.1

### Patch Changes

- [#176](https://github.com/Effectful-Tech/clanka/pull/176) [`7d0bf83`](https://github.com/Effectful-Tech/clanka/commit/7d0bf837a0405af6f88c95d664037dbf9143af66) Thanks [@tim-smart](https://github.com/tim-smart)! - Discover host-bound skills from explicitly configured HERMES_HOME/skills, with project skills taking precedence over host skills and host skills over user skills. Unset or empty HERMES_HOME preserves existing discovery.

## 0.5.0

### Minor Changes

- [#174](https://github.com/Effectful-Tech/clanka/pull/174) [`f78e00a`](https://github.com/Effectful-Tech/clanka/commit/f78e00a6f5ed9a4ffd6210d9d068bc0394a7afff) Thanks [@tim-smart](https://github.com/tim-smart)! - Add a `changeDirectory` tool that validates and changes the executor's working directory across tool calls and scripts. Navigation is shared with delegates, while startup configuration and the semantic-search index root stay fixed. Keep semantic-index updates anchored to absolute file paths after navigation.

## 0.4.0

### Minor Changes

- [#172](https://github.com/Effectful-Tech/clanka/pull/172) [`5182bad`](https://github.com/Effectful-Tech/clanka/commit/5182bad8777cbb8758ae7bc26df4c2dd4fa2ed3e) Thanks [@tim-smart](https://github.com/tim-smart)! - Add Agent Skills support. Discover skills in project and user `.agents/skills` directories on the executor, expose them through `AgentExecutor.Capabilities.skills`, and list them in the system prompt for on-demand reading.

- [#171](https://github.com/Effectful-Tech/clanka/pull/171) [`062c6aa`](https://github.com/Effectful-Tech/clanka/commit/062c6aa777b97b08ef4324248c7d7978ee643788) Thanks [@tim-smart](https://github.com/tim-smart)! - Add auto-compaction: an always-on 32k character cap on `execute` results and threshold / overflow compaction of the live Prompt (`Compaction` module, `CompactionConfig`, `ExecuteOutputCapped` / `CompactionStarted` / `CompactionEnded` output events). Disable compaction with `--no-compaction` or `CLANKA_COMPACTION=false`; the output cap stays on.

  By default, threshold compaction triggers above 220k tokens of reported usage or estimated prompt size, using a 236k context window with a 16k reserve. Exactly 220k tokens does not trigger compaction.

  Summaries use `streamText`, as the Codex backend rejects non-streaming requests. Codex also rejects `max_output_tokens`, so its summaries have no configured output-token cap; Copilot retains a 4k cap. Compaction handles stalled summarizers, interrupted overflow recovery, and proxy 413 responses. Failed threshold compactions close their progress event. ACP session replay hides the synthetic summary while retaining it in the model's history.

## 0.3.1

### Patch Changes

- [`9b8ed42`](https://github.com/Effectful-Tech/clanka/commit/9b8ed42d1b64f8a3d416880743dfc052822df4f8) Thanks [@tim-smart](https://github.com/tim-smart)! - bump cli version

## 0.3.0

### Minor Changes

- [`ac008eb`](https://github.com/Effectful-Tech/clanka/commit/ac008ebd7a7d53b9c9eab6ea828cb152bedb7695) Thanks [@tim-smart](https://github.com/tim-smart)! - add `clanka acp` subcommand, an Agent Client Protocol server over stdio

## 0.2.72

### Patch Changes

- [`748af1b`](https://github.com/Effectful-Tech/clanka/commit/748af1b76eba3edb99a0925b67bd66b5aa64569e) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.2.71

### Patch Changes

- [`1e29a85`](https://github.com/Effectful-Tech/clanka/commit/1e29a85d8150101af83027a50fc78fc709f9e511) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.2.70

### Patch Changes

- [`fd31c08`](https://github.com/Effectful-Tech/clanka/commit/fd31c081e5764dbe8441facb7f9287071c4d063c) Thanks [@tim-smart](https://github.com/tim-smart)! - Replace sqlite vector extension

## 0.2.69

### Patch Changes

- [`f993dbe`](https://github.com/Effectful-Tech/clanka/commit/f993dbe506f460541867b426bd2ee7fff3a165c3) Thanks [@tim-smart](https://github.com/tim-smart)! - update dependencies

## 0.2.68

### Patch Changes

- [#162](https://github.com/Effectful-Tech/clanka/pull/162) [`b138eac`](https://github.com/Effectful-Tech/clanka/commit/b138eac7ed59f4e963cce610e4337bf6ea596810) Thanks [@IMax153](https://github.com/IMax153)! - Upgrade to latest Effect 4.0 beta version

## 0.2.67

### Patch Changes

- [`f3996b3`](https://github.com/Effectful-Tech/clanka/commit/f3996b31c12222a5f0686123bee8b2e78923b7e2) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix script preprocessing for nested template literal interpolations inside patch content.

## 0.2.66

### Patch Changes

- [`f7bd722`](https://github.com/Effectful-Tech/clanka/commit/f7bd7220688c26ba770c3c2c1d5fce3aa02a8d85) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.2.65

### Patch Changes

- [`b2c8e34`](https://github.com/Effectful-Tech/clanka/commit/b2c8e34aa76cde0d14fdfcd426a2970b873f79a3) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.2.64

### Patch Changes

- [`47549d0`](https://github.com/Effectful-Tech/clanka/commit/47549d0a654e165482ae6f5e5181e63bbae51be4) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix script preprocessing for multiline assigned templates with standalone closing backticks.

## 0.2.63

### Patch Changes

- [`c06aef8`](https://github.com/Effectful-Tech/clanka/commit/c06aef82d37e46d357be4e9b88a888c767491910) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.2.62

### Patch Changes

- [`4ff0e3f`](https://github.com/Effectful-Tech/clanka/commit/4ff0e3fd7d2df7e962eefb626ca42185e17ccb28) Thanks [@tim-smart](https://github.com/tim-smart)! - relax peer deps

## 0.2.61

### Patch Changes

- [`e2128f4`](https://github.com/Effectful-Tech/clanka/commit/e2128f4a504c75002cef86cb00fe91f68590238d) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.2.60

### Patch Changes

- [`e77e44f`](https://github.com/Effectful-Tech/clanka/commit/e77e44feb49ab0a41408c8f2989e14e9ab1b84e5) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.2.59

### Patch Changes

- [`1335ebb`](https://github.com/Effectful-Tech/clanka/commit/1335ebbcc8a51c5a245160b8898e82a30df62e6d) Thanks [@tim-smart](https://github.com/tim-smart)! - disable console colors

## 0.2.58

### Patch Changes

- [`9b5da82`](https://github.com/Effectful-Tech/clanka/commit/9b5da82301fad79a82c6bd46aada833829fd64b4) Thanks [@tim-smart](https://github.com/tim-smart)! - seperate schemas

## 0.2.57

### Patch Changes

- [`d0e7bbf`](https://github.com/Effectful-Tech/clanka/commit/d0e7bbf8f122df81cf2eec13ba6ff1ce7dcff40f) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.2.56

### Patch Changes

- [`f1e2bf8`](https://github.com/Effectful-Tech/clanka/commit/f1e2bf8d19d0f8cea399b437c25b4186bce3f886) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.2.55

### Patch Changes

- [`7fa0349`](https://github.com/Effectful-Tech/clanka/commit/7fa0349a0630d76f8672515f37c1a65b1217262c) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.2.54

### Patch Changes

- [`332d2cc`](https://github.com/Effectful-Tech/clanka/commit/332d2cc2f4d32a0e9d4f86cbdcfbab8a5f0a8781) Thanks [@tim-smart](https://github.com/tim-smart)! - fix executeUnsafe

## 0.2.53

### Patch Changes

- [`b138f96`](https://github.com/Effectful-Tech/clanka/commit/b138f9658d6b72c450a462984351bec3ccd07e98) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.2.52

### Patch Changes

- [`88489f5`](https://github.com/Effectful-Tech/clanka/commit/88489f5031a685ded7600f10594095d09dc7daf9) Thanks [@tim-smart](https://github.com/tim-smart)! - loosen peer deps

## 0.2.51

### Patch Changes

- [`ca3fa82`](https://github.com/Effectful-Tech/clanka/commit/ca3fa828a7cbb98ced8380756c4bb77b5227c4b7) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

- [`d63278b`](https://github.com/Effectful-Tech/clanka/commit/d63278b6ac8e1354e96536fccc2b91ad4abaa9e9) Thanks [@tim-smart](https://github.com/tim-smart)! - peer deps

## 0.2.50

### Patch Changes

- [`f7b2960`](https://github.com/Effectful-Tech/clanka/commit/f7b296080fbf60db9a59504d1a274ae7ac420139) Thanks [@tim-smart](https://github.com/tim-smart)! - allow providing custom verfication code handling

- [`5c88bb9`](https://github.com/Effectful-Tech/clanka/commit/5c88bb9cab83ac152b48d01a3a4b7cc44a51da20) Thanks [@tim-smart](https://github.com/tim-smart)! - add AgentExecutor.executeUnsafe

## 0.2.49

### Patch Changes

- [`31721da`](https://github.com/Effectful-Tech/clanka/commit/31721da75e28e7f2cf027e84facea46f1ac612be) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.2.48

### Patch Changes

- [`652709e`](https://github.com/Effectful-Tech/clanka/commit/652709e24dae66135adc439942814ef610d4576b) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix script preprocessing to follow assignment root identifiers so template literals are escaped even when a writeFile content value is derived from another variable (e.g. `content = spec.replaceAll(...)`). This resolves the failing patch20 preprocessing fixture.

## 0.2.47

### Patch Changes

- [`dccd219`](https://github.com/Effectful-Tech/clanka/commit/dccd219bde0eb51b847f81c4ab4af6e8b1a7af2f) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.2.46

### Patch Changes

- [`33beb46`](https://github.com/Effectful-Tech/clanka/commit/33beb4686a87845c1f3bc99c2fcd9e0a2bf77e57) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

- [`037b522`](https://github.com/Effectful-Tech/clanka/commit/037b522c7d1b8371c463fcf8dae7823ded2384c5) Thanks [@tim-smart](https://github.com/tim-smart)! - increase turn timeout to 5 minute

## 0.2.45

### Patch Changes

- [`9c78557`](https://github.com/Effectful-Tech/clanka/commit/9c78557e92c19f84d4ceddb1d7087ddd0ea3b31d) Thanks [@tim-smart](https://github.com/tim-smart)! - don't send partial responses back

## 0.2.44

### Patch Changes

- [`764be7b`](https://github.com/Effectful-Tech/clanka/commit/764be7bed9ed20bd7a611fc81777ec1c85175dbf) Thanks [@tim-smart](https://github.com/tim-smart)! - tweak turn timeout to append response

## 0.2.43

### Patch Changes

- [`10f7003`](https://github.com/Effectful-Tech/clanka/commit/10f7003e2dc8201a3d9a427b7f3d3a3246e15662) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix script preprocessing for patch templates so doubly-escaped markdown code-span backticks are normalized without breaking valid escaped backticks inside code snippets.

## 0.2.42

### Patch Changes

- [`013f30d`](https://github.com/Effectful-Tech/clanka/commit/013f30d310c2e26c6a849ade9e6a5d7d09b8917f) Thanks [@tim-smart](https://github.com/tim-smart)! - bring back TurnTimeout

## 0.2.41

### Patch Changes

- [`e7a4178`](https://github.com/Effectful-Tech/clanka/commit/e7a4178b80de0baf1273153898606bcc9857e257) Thanks [@tim-smart](https://github.com/tim-smart)! - fix script preprocessing for String.raw tagged template literals so broken markdown code fences are escaped correctly

## 0.2.40

### Patch Changes

- [`1bc2ba3`](https://github.com/Effectful-Tech/clanka/commit/1bc2ba33ff33da0459e5620538789b53b870f8e1) Thanks [@tim-smart](https://github.com/tim-smart)! - remove TurnTimeout

## 0.2.39

### Patch Changes

- [`edaf4fb`](https://github.com/Effectful-Tech/clanka/commit/edaf4fb6f54dec10b3432d2389973833c0e4f1f8) Thanks [@tim-smart](https://github.com/tim-smart)! - claude can be dumb

## 0.2.38

### Patch Changes

- [`e195284`](https://github.com/Effectful-Tech/clanka/commit/e1952847fcb30092f033c5db6fd1288887a65d20) Thanks [@tim-smart](https://github.com/tim-smart)! - simplify prompt

## 0.2.37

### Patch Changes

- [`f8aeea2`](https://github.com/Effectful-Tech/clanka/commit/f8aeea2f77975b8585ae88ab26114e512d2442fb) Thanks [@tim-smart](https://github.com/tim-smart)! - add TurnTimeout reference

## 0.2.36

### Patch Changes

- [`50143fb`](https://github.com/Effectful-Tech/clanka/commit/50143fb24bd17bb9f135b80361d16b6dff88cd5e) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix script preprocessing for nested applyPatch template literals without changing fixture inputs.

## 0.2.35

### Patch Changes

- [`825e376`](https://github.com/Effectful-Tech/clanka/commit/825e37619738f5ce64b62efcd8d75639400ca50a) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix script preprocessing so applyPatch templates keep repeated control-escape strings stable while still escaping broken nested template content.

## 0.2.34

### Patch Changes

- [`e73b9b2`](https://github.com/Effectful-Tech/clanka/commit/e73b9b2b97caccac268372ef8e9782c5fc996201) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.2.33

### Patch Changes

- [`dcf255d`](https://github.com/Effectful-Tech/clanka/commit/dcf255dc2710ef79480c238c27083726d6be0d96) Thanks [@tim-smart](https://github.com/tim-smart)! - update prompt

- [`11e5871`](https://github.com/Effectful-Tech/clanka/commit/11e58714a379442f5d5d71362a0910e8bf42598e) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix script preprocessing for applyPatch templates that intentionally preserve literal template markers via string-based interpolations.

## 0.2.32

### Patch Changes

- [`eb419e1`](https://github.com/Effectful-Tech/clanka/commit/eb419e1285885f9f69b644cfe6927a2414b89fe0) Thanks [@tim-smart](https://github.com/tim-smart)! - prompt tweaks

## 0.2.31

### Patch Changes

- [`ab19e49`](https://github.com/Effectful-Tech/clanka/commit/ab19e4995516b2ef6088f0662870328137eb0dc5) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

- [`7da73ae`](https://github.com/Effectful-Tech/clanka/commit/7da73ae0464a908ba89f53b5f1bb15eae3b9febc) Thanks [@tim-smart](https://github.com/tim-smart)! - prompt tweaks

## 0.2.30

### Patch Changes

- [`d7f700f`](https://github.com/Effectful-Tech/clanka/commit/d7f700f446ec355fd972afd1792c293e5a3ae087) Thanks [@tim-smart](https://github.com/tim-smart)! - expose history ref

- [`7286392`](https://github.com/Effectful-Tech/clanka/commit/7286392f9e149b2d01ea78b5df578cee28203eb2) Thanks [@tim-smart](https://github.com/tim-smart)! - add todo list

## 0.2.29

### Patch Changes

- [`761957b`](https://github.com/Effectful-Tech/clanka/commit/761957b0335a9a6feec12b50a0b7c4a5a789c2a7) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix script preprocessing for applyPatch templates that include nested template literals in patch content.

- [`82a0dfc`](https://github.com/Effectful-Tech/clanka/commit/82a0dfcc17cb2dc993d02b24c1eeeb4d162834fb) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix script preprocessing so applyPatch template content keeps already-escaped template markers while still escaping unescaped backticks.

- [`d88f7f3`](https://github.com/Effectful-Tech/clanka/commit/d88f7f3add98954685fb25e94a4dccaa9e75c107) Thanks [@tim-smart](https://github.com/tim-smart)! - Rewrite ScriptPreprocessing with a clearer target-scanning pipeline while preserving template escaping behavior.

## 0.2.28

### Patch Changes

- [`bbefa4a`](https://github.com/Effectful-Tech/clanka/commit/bbefa4a2c67f7db2a500d80e130a4c1c18ab705c) Thanks [@tim-smart](https://github.com/tim-smart)! - don't use reasoning parts in conversation final summary

## 0.2.27

### Patch Changes

- [`383a372`](https://github.com/Effectful-Tech/clanka/commit/383a3723706b9d401a02e1d57e6090d6009091b5) Thanks [@tim-smart](https://github.com/tim-smart)! - remove taskComplete from system prompt in conversation mode

- [`b27fa5a`](https://github.com/Effectful-Tech/clanka/commit/b27fa5a7c89f9f01a1f2224f86eef72aa1ccffe1) Thanks [@tim-smart](https://github.com/tim-smart)! - allow customizing search database directory

## 0.2.26

### Patch Changes

- [`ae342db`](https://github.com/Effectful-Tech/clanka/commit/ae342dbc3999503bbfad6b084021a942f6a61068) Thanks [@tim-smart](https://github.com/tim-smart)! - Add an Agent conversation mode flag that exits when a reply completes without tool calls, while still honoring taskComplete.

## 0.2.25

### Patch Changes

- [`5fbb010`](https://github.com/Effectful-Tech/clanka/commit/5fbb01010f0ff52a7e47f2553ca1a19d6a1a74b7) Thanks [@tim-smart](https://github.com/tim-smart)! - decrease embedding batch size

## 0.2.24

### Patch Changes

- [`ae14234`](https://github.com/Effectful-Tech/clanka/commit/ae1423485147bb4c6e4dfc8a3796acd8697be37e) Thanks [@tim-smart](https://github.com/tim-smart)! - move some deps for cli

- [`52fdb10`](https://github.com/Effectful-Tech/clanka/commit/52fdb10efc5128dd5fa8cffb3a5fcf5e21c7d41b) Thanks [@tim-smart](https://github.com/tim-smart)! - don't import SemanticSearch impl unless needed

## 0.2.23

### Patch Changes

- [`d205b45`](https://github.com/Effectful-Tech/clanka/commit/d205b45d8cb8dbbb83b793bf06d232ef8921a713) Thanks [@tim-smart](https://github.com/tim-smart)! - fix duplicate flag

## 0.2.22

### Patch Changes

- [`ceb557d`](https://github.com/Effectful-Tech/clanka/commit/ceb557df00c45167cf57f877a0488e721342139b) Thanks [@tim-smart](https://github.com/tim-smart)! - more cli options

## 0.2.21

### Patch Changes

- [`cc55066`](https://github.com/Effectful-Tech/clanka/commit/cc550665fd8520273538166618cd65bc1f879624) Thanks [@tim-smart](https://github.com/tim-smart)! - fix script preprocessing for writeFile content sourced from Object.entries maps by normalizing over-escaped template markers in assigned objects

## 0.2.20

### Patch Changes

- [`573f88a`](https://github.com/Effectful-Tech/clanka/commit/573f88a9cf2c40e7caf54049a16b4df50b9ca32d) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

- [#112](https://github.com/Effectful-Tech/clanka/pull/112) [`fee2a1c`](https://github.com/Effectful-Tech/clanka/commit/fee2a1c517e172f960b3d6f35003dc4444bbdee2) Thanks [@tim-smart](https://github.com/tim-smart)! - Add character-based chunk size limits to CodeChunker with overlap-preserving splitting, and allow SemanticSearch chunking to configure chunkMaxCharacters (default 30,000).

- [`8eef33e`](https://github.com/Effectful-Tech/clanka/commit/8eef33e253bb33647b78e793a26baef90c95f308) Thanks [@tim-smart](https://github.com/tim-smart)! - add note about applyPatch

## 0.2.19

### Patch Changes

- [`7fb8e3b`](https://github.com/Effectful-Tech/clanka/commit/7fb8e3b59d188cf160d7224f2c2d2aea969cd8b5) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix script preprocessing for non-patch template literals that contain doubly escaped markdown markers (for example, \\`code\\`). These are now normalized to single escaped markers before preprocessing so task summaries remain stable and valid. Also fix assigned template detection to correctly handle multiline patch literals that close at end-of-line, ensuring trailing backticks inside patch content are escaped.

## 0.2.18

### Patch Changes

- [`d6f06e3`](https://github.com/Effectful-Tech/clanka/commit/d6f06e35c2757778f86a4004d11cad323e1e2f7a) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix script preprocessing for task update descriptions by escaping broken backticks in `updateTask` `description` templates (including identifier assignments), while preserving existing non-patch escapes.

## 0.2.17

### Patch Changes

- [`279e496`](https://github.com/Effectful-Tech/clanka/commit/279e4967b20b0197f075b17ab90a3c7b38265fa2) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix script preprocessing for broken patch templates by handling standalone `patch` assignments and normalizing over-escaped quoted words inside patch bodies before escaping template delimiters.

- [`8f43842`](https://github.com/Effectful-Tech/clanka/commit/8f43842d37316e960d5f1d4ff3a520d65e0b213b) Thanks [@tim-smart](https://github.com/tim-smart)! - update applyPatch description

## 0.2.16

### Patch Changes

- [`cefdea3`](https://github.com/Effectful-Tech/clanka/commit/cefdea32ee97f87ec66acd83120a015e3ddf69c2) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix script preprocessing for tool-call templates by selecting the last matching template delimiter instead of the first. This prevents premature termination when writeFile content contains markdown inline code spans with commas, and correctly escapes all internal backticks.

## 0.2.15

### Patch Changes

- [`361800e`](https://github.com/Effectful-Tech/clanka/commit/361800eb3c2612bb873f9c80661465f50fbd03f2) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix script preprocessing for tool-call template arguments by locating the template end from the call boundary instead of the first `)`-adjacent backtick. This prevents partial escaping when markdown inline code inside `taskComplete` or `applyPatch` contains patterns like ``code`),`.

## 0.2.14

### Patch Changes

- [`25368c9`](https://github.com/Effectful-Tech/clanka/commit/25368c95e2c4098ffa9c577168e4a6fbde98f012) Thanks [@tim-smart](https://github.com/tim-smart)! - Add TypeScript namespace support to CodeChunker AST chunking, including namespace declarations and nested members.

## 0.2.13

### Patch Changes

- [`6666be6`](https://github.com/Effectful-Tech/clanka/commit/6666be6a0e70f7486418af4c8befaf77ba5f3203) Thanks [@tim-smart](https://github.com/tim-smart)! - batch existence checks

## 0.2.12

### Patch Changes

- [`85f5bb9`](https://github.com/Effectful-Tech/clanka/commit/85f5bb9a1308490ad98ab2eeeb8dd089d272c3f4) Thanks [@tim-smart](https://github.com/tim-smart)! - simpilify search api

## 0.2.11

### Patch Changes

- [`bd4568f`](https://github.com/Effectful-Tech/clanka/commit/bd4568fd04d3f453b44fd359790ade4a41cf7a67) Thanks [@tim-smart](https://github.com/tim-smart)! - allow configuring output truncation in pretty formatter

- [#101](https://github.com/Effectful-Tech/clanka/pull/101) [`78d1e07`](https://github.com/Effectful-Tech/clanka/commit/78d1e0774e11564284c9eeb64bbad7b95f1fb404) Thanks [@tim-smart](https://github.com/tim-smart)! - add script pre-processing fallback that escapes unescaped backticks in applyPatch, writeFile, and taskComplete template arguments before execution

## 0.2.10

### Patch Changes

- [`b1f690a`](https://github.com/Effectful-Tech/clanka/commit/b1f690addf7183876528d1971684aaa4fc00ea86) Thanks [@tim-smart](https://github.com/tim-smart)! - align tree sitter versions

## 0.2.9

### Patch Changes

- [`44a2da6`](https://github.com/Effectful-Tech/clanka/commit/44a2da695d57075c075c2aec6c2181c362d40ff2) Thanks [@tim-smart](https://github.com/tim-smart)! - downgrade tree sitter

## 0.2.8

### Patch Changes

- [`1fbe66c`](https://github.com/Effectful-Tech/clanka/commit/1fbe66c1702220e3e1c2d2b4370bbcc90dfc77ca) Thanks [@tim-smart](https://github.com/tim-smart)! - bump treesitter versions

## 0.2.7

### Patch Changes

- [`a37a374`](https://github.com/Effectful-Tech/clanka/commit/a37a37473f8f3639d8e61553c35ad3cbc6a9f51f) Thanks [@tim-smart](https://github.com/tim-smart)! - update tree sitter parsers

## 0.2.6

### Patch Changes

- [#93](https://github.com/Effectful-Tech/clanka/pull/93) [`90ef4b7`](https://github.com/Effectful-Tech/clanka/commit/90ef4b7537033b2f024652c8d9ecca182db237cb) Thanks [@tim-smart](https://github.com/tim-smart)! - Switch CodeChunker to tree-sitter AST chunking for JavaScript and TypeScript files, add chunk metadata fields (name, type, parent), and remove contentHash from chunks. SemanticSearch now computes chunk hashes from embedding input instead.

## 0.2.5

### Patch Changes

- [#94](https://github.com/Effectful-Tech/clanka/pull/94) [`9489743`](https://github.com/Effectful-Tech/clanka/commit/9489743dd485770ac61c3b909b93477a0c6c1327) Thanks [@tim-smart](https://github.com/tim-smart)! - Fix SemanticSearch embedding resolver wiring so `embeddingRequestDelay` controls `RequestResolver.setDelay` (defaulting to 50ms), instead of incorrectly deriving delay from `embeddingBatchSize`. Add regression tests for explicit and default delay behavior.

- [`54fb2b8`](https://github.com/Effectful-Tech/clanka/commit/54fb2b89f5e64d2b280dbbd60c5983cbf2fd1773) Thanks [@tim-smart](https://github.com/tim-smart)! - demote delegate tool

## 0.2.4

### Patch Changes

- [`48008dd`](https://github.com/Effectful-Tech/clanka/commit/48008dd32ee9e3238077c78ad684d63ae7685aae) Thanks [@tim-smart](https://github.com/tim-smart)! - prompt tweaks

## 0.2.3

### Patch Changes

- [`75c9040`](https://github.com/Effectful-Tech/clanka/commit/75c904068ffee38365a52afd4ddfe81be12d8d26) Thanks [@tim-smart](https://github.com/tim-smart)! - reset log anotations for executor

## 0.2.2

### Patch Changes

- [`a2d025a`](https://github.com/Effectful-Tech/clanka/commit/a2d025a5cc25c5127c648484a57b3beb7d1e5cad) Thanks [@tim-smart](https://github.com/tim-smart)! - prompt tweaks

## 0.2.1

### Patch Changes

- [`4b21675`](https://github.com/Effectful-Tech/clanka/commit/4b2167594eeb6f9b8c5c9b0cefa6111a7c5ee8f5) Thanks [@tim-smart](https://github.com/tim-smart)! - seperate context tokens from input in usage

## 0.2.0

### Minor Changes

- [#84](https://github.com/Effectful-Tech/clanka/pull/84) [`19a9c1a`](https://github.com/Effectful-Tech/clanka/commit/19a9c1a9d145317e3da01e34c4834b620d4a2572) Thanks [@tim-smart](https://github.com/tim-smart)! - Replace `SemanticSearch.reindex` with file-specific index update methods.
  - Add `SemanticSearch.updateFile(path)` to re-chunk and re-embed a single file.
  - Add `SemanticSearch.removeFile(path)` to remove a single file from the index.
  - Add `CodeChunker.chunkFile` and `CodeChunker.chunkFiles` for targeted chunking.
  - Update `AgentTools` file mutation handlers to call targeted semantic index updates instead of global reindexing.

## 0.1.22

### Patch Changes

- [`ac822c5`](https://github.com/Effectful-Tech/clanka/commit/ac822c5540b20a1f0e926ab291bcb3239a2caa32) Thanks [@tim-smart](https://github.com/tim-smart)! - remove console.log

## 0.1.21

### Patch Changes

- [#80](https://github.com/Effectful-Tech/clanka/pull/80) [`fdd0ff7`](https://github.com/Effectful-Tech/clanka/commit/fdd0ff7e20b6fada7d702c66da9bb6ddb32736b3) Thanks [@tim-smart](https://github.com/tim-smart)! - Add `SemanticSearch`

## 0.1.20

### Patch Changes

- [`c605265`](https://github.com/Effectful-Tech/clanka/commit/c605265f57e7040d819f2324e820fd4224bd82f9) Thanks [@tim-smart](https://github.com/tim-smart)! - use rg max columns

## 0.1.19

### Patch Changes

- [`075d63a`](https://github.com/Effectful-Tech/clanka/commit/075d63af70bc02ef6cd1f3d73245f3b95771f5d8) Thanks [@tim-smart](https://github.com/tim-smart)! - use rg --header

## 0.1.18

### Patch Changes

- [`60294d5`](https://github.com/Effectful-Tech/clanka/commit/60294d50d09e8112f95c9da404e410e3daa4116a) Thanks [@tim-smart](https://github.com/tim-smart)! - output Usage parts

## 0.1.17

### Patch Changes

- [`41d5f59`](https://github.com/Effectful-Tech/clanka/commit/41d5f590b09ee59d62dce341d92b2361f32453bb) Thanks [@tim-smart](https://github.com/tim-smart)! - ws errors

## 0.1.16

### Patch Changes

- [`9274f21`](https://github.com/Effectful-Tech/clanka/commit/9274f215ada02c0d4fd75e054ba3caf7970dcda3) Thanks [@tim-smart](https://github.com/tim-smart)! - prompt tweakd

## 0.1.15

### Patch Changes

- [`3983176`](https://github.com/Effectful-Tech/clanka/commit/398317663b9d988490fdabb44229dbcf6336adb2) Thanks [@tim-smart](https://github.com/tim-smart)! - improve Layer memoization

## 0.1.14

### Patch Changes

- [`db0d855`](https://github.com/Effectful-Tech/clanka/commit/db0d8555c154a1cfdeb0850d4572f48d2e621873) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.1.13

### Patch Changes

- [`19beec6`](https://github.com/Effectful-Tech/clanka/commit/19beec6549616ac4d409e7f97354cd6885faf986) Thanks [@tim-smart](https://github.com/tim-smart)! - update effect

## 0.1.12

### Patch Changes

- [`b817eeb`](https://github.com/Effectful-Tech/clanka/commit/b817eebadcef5cd7bf82160a444ca5f9cefee47c) Thanks [@tim-smart](https://github.com/tim-smart)! - switch to single tool only

## 0.1.11

### Patch Changes

- [`cf50ca4`](https://github.com/Effectful-Tech/clanka/commit/cf50ca459008728dbd74018af78b9f56ef812d9b) Thanks [@tim-smart](https://github.com/tim-smart)! - use duration format

## 0.1.10

### Patch Changes

- [`216f37b`](https://github.com/Effectful-Tech/clanka/commit/216f37b0559547e622835a642634dd5069c457f8) Thanks [@tim-smart](https://github.com/tim-smart)! - improve tool instructions

## 0.1.9

### Patch Changes

- [`de281e5`](https://github.com/Effectful-Tech/clanka/commit/de281e5ad7220b129ca780f55c819139159bfe92) Thanks [@tim-smart](https://github.com/tim-smart)! - remove "Javascript output" from output

## 0.1.8

### Patch Changes

- [`201bf24`](https://github.com/Effectful-Tech/clanka/commit/201bf24f206309b35dec7d25f58a5cb8affea19f) Thanks [@tim-smart](https://github.com/tim-smart)! - use ms for bash timeout

## 0.1.7

### Patch Changes

- [#65](https://github.com/Effectful-Tech/clanka/pull/65) [`96bd44b`](https://github.com/Effectful-Tech/clanka/commit/96bd44b57d87cea7f8777f975ab6685c69bae434) Thanks [@tim-smart](https://github.com/tim-smart)! - Add an optional `timeout` field to the `bash` tool parameters and change the `bash` tool input shape to `{ command, timeout? }` (with `command` as the parameter name in rendered typings).

  The timeout is specified in seconds and defaults to 120 seconds.

## 0.1.6

### Patch Changes

- [`c37b725`](https://github.com/Effectful-Tech/clanka/commit/c37b72521afc876d3f95b1a39c416f98690f095c) Thanks [@tim-smart](https://github.com/tim-smart)! - clean up imports

- [`1aac21a`](https://github.com/Effectful-Tech/clanka/commit/1aac21a26cd097afe5cedb31d7813ea15af8ed1e) Thanks [@tim-smart](https://github.com/tim-smart)! - add note about not sharing variables

## 0.1.5

### Patch Changes

- [`f2d5219`](https://github.com/Effectful-Tech/clanka/commit/f2d52197f271723d3bc1bb8388bb4e3071370000) Thanks [@tim-smart](https://github.com/tim-smart)! - improve claude support

## 0.1.4

### Patch Changes

- [#61](https://github.com/Effectful-Tech/clanka/pull/61) [`a4d55da`](https://github.com/Effectful-Tech/clanka/commit/a4d55da778a37bc456315124e3c6e894ecb4a4de) Thanks [@tim-smart](https://github.com/tim-smart)! - Add a new `search` AgentTool that spawns a subagent from a textual search description and returns its findings.

  The `search` subagent is explicitly instructed not to call `search` recursively, and to return a concise report with file paths, line numbers, and code snippets.

## 0.1.3

### Patch Changes

- [`ad9b2da`](https://github.com/Effectful-Tech/clanka/commit/ad9b2da9371aab7122f3e15bd3c64e960f06aa15) Thanks [@tim-smart](https://github.com/tim-smart)! - remove rg noIgnore option

- [#60](https://github.com/Effectful-Tech/clanka/pull/60) [`e9dd2e3`](https://github.com/Effectful-Tech/clanka/commit/e9dd2e3690b20a34e96cd17f8174058288410656) Thanks [@tim-smart](https://github.com/tim-smart)! - Strip a single outer markdown code fence before passing generated scripts to the executor, so wrapped JavaScript responses execute directly.

## 0.1.2

### Patch Changes

- [`4e2721e`](https://github.com/Effectful-Tech/clanka/commit/4e2721e8c9acae4fff14af56862231e1e7636d9c) Thanks [@tim-smart](https://github.com/tim-smart)! - add Rpc layers for AgentExecutor

## 0.1.1

### Patch Changes

- [`2891046`](https://github.com/Effectful-Tech/clanka/commit/28910469548cded1fd85aa790bf67ae032052f93) Thanks [@tim-smart](https://github.com/tim-smart)! - add replay to output broadcast

## 0.1.0

### Minor Changes

- [`8e1d893`](https://github.com/Effectful-Tech/clanka/commit/8e1d893f785562fb2ff894176cb3dc3f130e3937) Thanks [@tim-smart](https://github.com/tim-smart)! - Seperate executor completely from agent

## 0.0.29

### Patch Changes

- [#55](https://github.com/Effectful-Tech/clanka/pull/55) [`37f007c`](https://github.com/Effectful-Tech/clanka/commit/37f007c79a6b30ae528f11455a9c1aa00e57a4b7) Thanks [@tim-smart](https://github.com/tim-smart)! - Add a brief inline comment next to `declare const fetch` in both system prompt variants to clarify that it exposes the global Fetch API for HTTP requests.

- [#53](https://github.com/Effectful-Tech/clanka/pull/53) [`88d72fa`](https://github.com/Effectful-Tech/clanka/commit/88d72fa6945833cbd017a22c5869123f52bbfe6b) Thanks [@tim-smart](https://github.com/tim-smart)! - Use `HttpClient.followRedirects()` in `WebToMarkdown` so redirected URLs are fetched successfully before markdown conversion. Added a regression test covering a 302 redirect flow in `WebToMarkdown.convertUrl`.

## 0.0.28

### Patch Changes

- [`d10f450`](https://github.com/Effectful-Tech/clanka/commit/d10f4509c2f8e58795c2210512751f3a05e10f95) Thanks [@tim-smart](https://github.com/tim-smart)! - fix toolkit types

## 0.0.27

### Patch Changes

- [`b388c8f`](https://github.com/tim-smart/clanka/commit/b388c8f9b9b1d712fca974b28d04c16291e3d617) Thanks [@tim-smart](https://github.com/tim-smart)! - add web search

- [#51](https://github.com/tim-smart/clanka/pull/51) [`23fa4b4`](https://github.com/tim-smart/clanka/commit/23fa4b49d98c6a4c0a76194ecbe3a26f6be9fa48) Thanks [@tim-smart](https://github.com/tim-smart)! - Allow wrapped applyPatch inputs to succeed when `*** End Patch` is missing at EOF.

## 0.0.26

### Patch Changes

- [`bdf196f`](https://github.com/tim-smart/clanka/commit/bdf196f2671c122874743b816c81ff721c20c39c) Thanks [@tim-smart](https://github.com/tim-smart)! - use -uu for rg no ignore

## 0.0.25

### Patch Changes

- [`589c2cb`](https://github.com/tim-smart/clanka/commit/589c2cbb18d079e7e67ef2b7fc209382fa69e464) Thanks [@tim-smart](https://github.com/tim-smart)! - try avoid nested delegation

## 0.0.24

### Patch Changes

- [`f1e8aa0`](https://github.com/tim-smart/clanka/commit/f1e8aa0d8c8c4b9c80ffb2bd61658617f0681902) Thanks [@tim-smart](https://github.com/tim-smart)! - enable noIgnore when glob is set

## 0.0.23

### Patch Changes

- [`3ec9faf`](https://github.com/tim-smart/clanka/commit/3ec9faf257e7e6ffa304037cd52827ad118aec76) Thanks [@tim-smart](https://github.com/tim-smart)! - allow writing existing files

- [#46](https://github.com/tim-smart/clanka/pull/46) [`be02802`](https://github.com/tim-smart/clanka/commit/be02802915a08377b5f6aeb2dba0696f51564fc4) Thanks [@tim-smart](https://github.com/tim-smart)! - Forward nested subagent events so delegated grandchildren show their start, progress, and completion output.

## 0.0.22

### Patch Changes

- [#42](https://github.com/tim-smart/clanka/pull/42) [`c61f6ed`](https://github.com/tim-smart/clanka/commit/c61f6ed9a4dd20c05382dbb7ec5b9bbca93e6994) Thanks [@tim-smart](https://github.com/tim-smart)! - Support both git/unified diff patches and wrapped apply_patch patches in the public applyPatch tool interface.

- [#42](https://github.com/tim-smart/clanka/pull/42) [`c61f6ed`](https://github.com/tim-smart/clanka/commit/c61f6ed9a4dd20c05382dbb7ec5b9bbca93e6994) Thanks [@tim-smart](https://github.com/tim-smart)! - Improve applyPatch test coverage with larger realistic multi-file git diff cases, context disambiguation, and atomic failure assertions.

- [#44](https://github.com/tim-smart/clanka/pull/44) [`8ad737d`](https://github.com/tim-smart/clanka/commit/8ad737d6fb380f0434a00324a2248a4ca19bac9c) Thanks [@tim-smart](https://github.com/tim-smart)! - Add a noIgnore option to the rg tool so ripgrep searches can include ignored files when requested.

## 0.0.21

### Patch Changes

- [`eee5638`](https://github.com/tim-smart/clanka/commit/eee5638b6bcf3ff4cee6dd273c0be983977534f1) Thanks [@tim-smart](https://github.com/tim-smart)! - tweak system

## 0.0.20

### Patch Changes

- [`5f76244`](https://github.com/tim-smart/clanka/commit/5f76244c6af8a560cd3335345af6c1457a0ebd5c) Thanks [@tim-smart](https://github.com/tim-smart)! - fix buffering and muxing

## 0.0.19

### Patch Changes

- [`983114f`](https://github.com/tim-smart/clanka/commit/983114f2fd7a0f8c4e7a4a78971fa6708d64460a) Thanks [@tim-smart](https://github.com/tim-smart)! - only require output stream for Muxer

## 0.0.18

### Patch Changes

- [`77efdd3`](https://github.com/tim-smart/clanka/commit/77efdd3179a6e90fb77e9ed93dde0eee62466bfb) Thanks [@tim-smart](https://github.com/tim-smart)! - add OutputFormatter.Muxer

## 0.0.17

### Patch Changes

- [`7f78db3`](https://github.com/tim-smart/clanka/commit/7f78db36a12294a234ddc72eab0fdcc1c75f808f) Thanks [@tim-smart](https://github.com/tim-smart)! - tweak tool prompt

## 0.0.16

### Patch Changes

- [`5ddd1cc`](https://github.com/tim-smart/clanka/commit/5ddd1cc1e7d9b19fe1fc67c57f1783b53b0f6326) Thanks [@tim-smart](https://github.com/tim-smart)! - rename createFile to writeFile

- [#35](https://github.com/tim-smart/clanka/pull/35) [`208f169`](https://github.com/tim-smart/clanka/commit/208f169cf60a3db5675959aba83ea80c2e6bc36c) Thanks [@tim-smart](https://github.com/tim-smart)! - Refactor applyPatch to accept git diff / unified diff input, including multi-file add, delete, and rename patches while preserving raw hunk support for single-file content transforms.

## 0.0.15

### Patch Changes

- [`42dd340`](https://github.com/tim-smart/clanka/commit/42dd3405c6e305d7d4d2a79171ac6a7127241cff) Thanks [@tim-smart](https://github.com/tim-smart)! - fix output locking

- [`d49cb7d`](https://github.com/tim-smart/clanka/commit/d49cb7d65c7656d2d65cee41d71190af3925fb2d) Thanks [@tim-smart](https://github.com/tim-smart)! - system tweaks

## 0.0.14

### Patch Changes

- [`1435087`](https://github.com/tim-smart/clanka/commit/143508729e23a4188cd4747b8949746750cf6b8a) Thanks [@tim-smart](https://github.com/tim-smart)! - prompt tweaks

## 0.0.13

### Patch Changes

- [`c4e3cb9`](https://github.com/tim-smart/clanka/commit/c4e3cb95c05bedbe361c41e25ce4447b4c7f71d6) Thanks [@tim-smart](https://github.com/tim-smart)! - revert

## 0.0.12

### Patch Changes

- [`f19901c`](https://github.com/tim-smart/clanka/commit/f19901c46895eaa21ca53c818188d945c941430a) Thanks [@tim-smart](https://github.com/tim-smart)! - dont fail promises due to interruption

## 0.0.11

### Patch Changes

- [`b0baf26`](https://github.com/tim-smart/clanka/commit/b0baf26f1cd53ffa0812dde8998a74f2d0cf613b) Thanks [@tim-smart](https://github.com/tim-smart)! - fix ScriptEnd not reset output lock

## 0.0.10

### Patch Changes

- [`f089121`](https://github.com/tim-smart/clanka/commit/f0891218366dcbb08d3554038c09ff96ff09592f) Thanks [@tim-smart](https://github.com/tim-smart)! - subagent/delegate/g

## 0.0.9

### Patch Changes

- [`1d2c46f`](https://github.com/tim-smart/clanka/commit/1d2c46f31c2e1f9355c1237899edebef2c960c04) Thanks [@tim-smart](https://github.com/tim-smart)! - fix singleToolMode detection

## 0.0.8

### Patch Changes

- [`67a789f`](https://github.com/tim-smart/clanka/commit/67a789fdf0471110c8171462e26969d12aec88c7) Thanks [@tim-smart](https://github.com/tim-smart)! - fix requirements

## 0.0.7

### Patch Changes

- [`eb56541`](https://github.com/tim-smart/clanka/commit/eb56541bd5686829095616b874e188d180511fc3) Thanks [@tim-smart](https://github.com/tim-smart)! - relax OutputFormatter

## 0.0.6

### Patch Changes

- [`d539084`](https://github.com/tim-smart/clanka/commit/d53908400b8d9541c3e48e342f9b40b6db66c22e) Thanks [@tim-smart](https://github.com/tim-smart)! - better handle void params

## 0.0.5

### Patch Changes

- [`ef011ca`](https://github.com/tim-smart/clanka/commit/ef011ca73f5a5d3ef1721a05db7278b9d50abd6c) Thanks [@tim-smart](https://github.com/tim-smart)! - support tool mode for models that don't work with plain js

- [`a1a9699`](https://github.com/tim-smart/clanka/commit/a1a96999e94a6f1a868ebd75766e25c4f382026e) Thanks [@tim-smart](https://github.com/tim-smart)! - Add a GitHub Copilot provider layer backed by the device auth flow and the Copilot OpenAI-compatible API.

  Implement `ScriptExtraction.extractScript` to extract fenced code blocks from markdown responses.

## 0.0.4

### Patch Changes

- [`5875e31`](https://github.com/tim-smart/clanka/commit/5875e31c6b6b70a2ebcb5867510d98ac46c4a4a8) Thanks [@tim-smart](https://github.com/tim-smart)! - refactor subagent output into a schema-wrapped part and flatten nested subagent streams

- [`ef78aa2`](https://github.com/tim-smart/clanka/commit/ef78aa2482e36f73838a5a3857fa7fb06b11a2c3) Thanks [@tim-smart](https://github.com/tim-smart)! - use assistant role for script output

- [`748376f`](https://github.com/tim-smart/clanka/commit/748376ffe0596a4d340562412550d1eda8432c46) Thanks [@tim-smart](https://github.com/tim-smart)! - add Agent.steer

## 0.0.3

### Patch Changes

- [`1a5553d`](https://github.com/tim-smart/clanka/commit/1a5553d9b08aa5a3dc0728789d1b4a8358741e82) Thanks [@tim-smart](https://github.com/tim-smart)! - let subagent know it is a subagent

## 0.0.2

### Patch Changes

- improvements

## 0.0.1

### Patch Changes

- initial
