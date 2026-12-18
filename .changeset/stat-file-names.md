---
'iryx-ui': patch
---

`IStat` no longer breaks a dev server when an ad blocker is on. Its built files were named `stat.js` and `Stat.js`, which EasyPrivacy blocks, so importing the package failed wherever its modules are served one by one. The files are renamed; the exports are unchanged.
