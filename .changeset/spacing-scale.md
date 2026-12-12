---
"iryx-ui": patch
---

Offsets and sizes that were hard-coded in `rem` now follow the spacing scale, so a project that changes `--spacing` moves them with everything else. `IScrollFade`'s default `size` is now `calc(var(--spacing) * 8)`, which is still 2rem at the default scale.
