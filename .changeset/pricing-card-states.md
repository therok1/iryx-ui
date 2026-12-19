---
'iryx-ui': minor
---

`IPricingCard` gains `price-loading` (with `price-loading-label`), `cta-loading`, `cta-disabled`, a `level` prop for the name's heading and a `period` slot. The featured card keeps its primary outline inside an `ITray`. `IPricingCard` and `ICard` now follow slots that appear or disappear after the first render, so a removed `footer` slot no longer leaves an empty button behind.
