---
'iryx-ui': minor
---

`useConfirm()` requests take a `body` component, for content such as a table of amounts under the description. `IDialog` gains `describe-body`, which announces the body to screen readers along with the description; `IConfirmDialog` uses it for `body`.
