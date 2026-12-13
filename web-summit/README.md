# Web Summit Qatar 2027

[English demo](https://aminerowwad.github.io/rowwad-components/web-summit/) · [Arabic demo](https://aminerowwad.github.io/rowwad-components/web-summit/?lang=ar)

Two standalone Web Components adapted from the Rowwad website’s EventBar and EventCard. Both use the original bilingual event copy, Web Summit Qatar artwork and Readex Pro. No Next.js or Tailwind runtime is required.

## Embed

Load the script once. Place the announcement above the site header and the event invitation in the footer. Either element can be used on its own.

```html
<script defer src="https://aminerowwad.github.io/rowwad-components/web-summit/web-summit.js"></script>
<rowwad-summit-bar lang="en"></rowwad-summit-bar>
<rowwad-summit-card lang="en"></rowwad-summit-card>
```

Set lang="ar" for Arabic and right-to-left layout. If omitted, the language defaults to the document language, with English as fallback. Both elements adapt to the width of their container.

The booking links default to the Rowwad contact route for the selected language with the event topic preselected. Set href to override the destination.

```html
<rowwad-summit-card lang="ar" href="/ar/contact?about=web-summit-2027"></rowwad-summit-card>
```

## Behavior

- The announcement can be dismissed. The card heading toggles its details. Preferences are stored separately per event in local storage, with an in-memory fallback.
- Call the element’s restore() method to reopen it. The bar emits summit-dismiss when closed.
- Both elements automatically hide at midnight in Doha on February 4, 2027. The preview attribute bypasses expiry and saved preferences for the gallery. Leave it off on production pages.
- The components honor reduced motion. The event configuration appears at the top of web-summit.js.

## Self-hosting

Serve web-summit.js with the adjacent WebP image and four WOFF2 files from the same directory. Use a classic deferred script. Keep the [Readex Pro license](./Readex-Pro-LICENSE.txt) with the fonts. The Web Summit Qatar mark is event artwork, separate from the font license.
