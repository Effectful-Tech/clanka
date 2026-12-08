---
"clanka": minor
---

Emit model text as `TextStart`, `TextDelta`, and `TextEnd` output events separately from `ReasoningStart`, `ReasoningDelta`, and `ReasoningEnd`. A text or reasoning block that a model call leaves open, such as one cut short by an error before a retry, is now closed with its end event.
