---
"@gemologic/sheen-date": minor
---

`TimeZoneSelect` and `DateTimePicker` now offer a searchable IANA timezone catalog by default. Search by city or zone ID, or open the dropdown to browse. The bundled list is the same on the server and in the browser.

Existing `options` and `timeZoneOptions` still take precedence. Omit them to use the catalog, or keep them to limit available zones and supply localized labels. Date and time fields also reflow in narrow panels.
