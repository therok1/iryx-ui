---
"iryx-ui": patch
---

Theme classes use Tailwind's canonical spellings (`data-disabled:` over `data-[disabled]:`, `has-data-icon:` over `has-[[data-icon]]:`, `p-3` over `px-3 py-3`). No visual change; overrides through `class` and `ui` merge as before.
