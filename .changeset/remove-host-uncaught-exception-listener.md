---
"clanka": patch
---

Remove the unused host-process `uncaughtException` listener from local agent executors; script execution runs in dedicated worker threads that manage their own listeners.
