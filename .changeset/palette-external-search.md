---
"iryx-ui": minor
---

`ICommandPalette` exposes the search text as `v-model:query` and takes `ignore-filter`, so results searched elsewhere (a full-text index, a server) are shown as given, with the first one highlighted as each batch arrives.

Group labels in `ICommandPalette` drop the uppercase mono style for plain sans text.
