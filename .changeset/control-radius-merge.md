---
"iryx-ui": patch
---

Register `rounded-control` with tailwind-merge, so a radius set after it — the multi-row tags input and combobox, the textarea, the signature pad, or a `class` prop — replaces it instead of landing beside it and losing to the pill.
 The same registration covers the `--animate-*` keyframes, so a `class` prop can replace a component's enter or exit animation.
