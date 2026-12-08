---
"iryx-ui": minor
---

New `--iryx-control-radius` token, defaulting to a pill. Pill-shaped controls — `IButton`, the field bases, `IToggle`, `IPinInput`, tag chips, pill tabs, calendar day cells, `INumberInput`'s stepper, and the nav items in `ISidebar`, `ISiteHeader`, `IMenubar`, `IToolbar`, `IPagination` and `ITree` — read it through a new `rounded-control` utility rather than `rounded-full`, so an app can square its controls off alongside its surfaces. True circles (switch and slider thumbs, status dots, radio marks, round avatars) are unchanged, and the default is pixel-identical to before.

`applyTheme` takes `controlRadius` alongside `radius`.

`ICard`'s corner read `var(--radius-2xl)`, a Tailwind `@theme inline` variable that is never emitted as a custom property, so the declaration was invalid and cards rendered square. It now resolves `--iryx-radius` directly, which also lets a scoped `--iryx-radius` reach a card. The same fix applies to `ITray`'s nested-card radius.
