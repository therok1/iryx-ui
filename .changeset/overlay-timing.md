---
"iryx-ui": minor
---

Overlays now close faster than they open: `IDialog` enters over 200ms and leaves in 150ms, `IDrawer` leaves in 250ms. `ICommandPalette` opens and closes instantly, since it is usually summoned from the keyboard. Toasts take 250ms to arrive, and in a top viewport they drop in from above instead of rising from below.
