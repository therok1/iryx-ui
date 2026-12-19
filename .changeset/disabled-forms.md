---
'iryx-ui': minor
---

`IForm` `disabled` now disables every field inside it, whatever the field's own `disabled` says. `IButton` is left alone, so Cancel and Close keep working.

Fields inside a native `<fieldset disabled>` are disabled too: `ISelect` and `IMenubar` no longer open on a mouse click there, and controls the browser does not disable itself, such as `IDateField`, `ISlider` and `ISignaturePad`, are locked as well.

`useDisabled()` gives a control of your own the same state. A disabled `IEditable` no longer enters edit mode on focus, and the swatches of a disabled `IColorPicker` can no longer be picked.
