---
"iryx-ui": minor
---

`IButton` and `IToggle` now shrink to 97% when pressed instead of nudging down a pixel, so an `IButton` no longer claims `translate` (it claims `scale` instead). `IToggle` had no press feedback before. The press, `ISwitch`'s thumb and `IRating`'s stars use the new `ease-out-strong` curve.
