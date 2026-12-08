---
"iryx-ui": patch
---

`ISelect` drops its `loop` prop. Reka UI's `SelectContent` no longer takes `loop`, so the prop had been a no-op; arrow keys stop at the ends of the list either way.
