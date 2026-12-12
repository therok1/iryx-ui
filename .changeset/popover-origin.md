---
"iryx-ui": minor
---

Popovers, menus, hover cards, tooltips, the combobox and the date picker now grow out of their trigger instead of fading in place, and leave faster than they arrive. `ISelect` gains the same entrance. Inside `IApp`, tooltips share one hover timer, so moving from one open tooltip to the next opens it instantly; `ITooltip`'s `delay` now applies per tooltip.
