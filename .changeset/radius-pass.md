---
'iryx-ui': patch
---

Radius pass: close buttons on `IDialog`, `IDrawer`, `IPopover`, `IAlert`, `IBanner` and toasts follow the control radius (a circle by default), as do the small icon buttons in `IInput` (clear), `ITable` (sort, expand), `ICode` (copy), `IFileUpload`, `ISignaturePad` and the `IAppShell` nav trigger. `IDialog`, `IConfirmDialog` and top/bottom `IDrawer` sheets use `rounded-3xl`, matching `IAppShell` and `ITray`. Card-style `IRadioGroup` and `ICheckbox` items and `ICode` blocks are `rounded-xl`, matching the textarea and file dropzone.
