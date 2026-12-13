# Rowwad bilingual logo

Open index.html in a browser to preview the full sequence offline. The demo contains its own copy of the script. Use rowwad-bilingual.svg for a static version.

## Integration

Copy rowwad-bilingual.js into your public assets folder and load it once per page.

```html
<script defer src="/assets/rowwad-bilingual.js"></script>
<rowwad-bilingual style="width: 100%"></rowwad-bilingual>
```

The component is transparent and independent of the original rowwad-logo element. Its default width is 600px, capped at the available width. The final aspect ratio is 600 / 83. The centered opening symbol extends beyond the final row height. Allow a total height of about 42% of the component width for the animation, with visible overflow. For a compact navigation bar use intro="off".

## Sequence and options

Automatic playback runs once per browser tab session for this version, on the first visible instance. Reloading or navigating to another page on the same origin shows the completed logo immediately. Replay remains available. The icon and bilingual versions keep independent session flags. If session storage is unavailable, playback is limited to once per page. The demo resets on a new session.

Use the deferred script in the page layout. No overlay, scroll lock or wait for animation completion is needed. Texture generation yields to browser rendering and input. The intro respects reduced motion.

The centered symbol opens with a galaxy preview and four glints. As the galaxy preview finishes at 1.96 seconds, it slides right and scales down. When it reaches its position at 2.60 seconds, the Arabic lettering reveals from the icon toward the left over 475 ms. The English line follows 65 ms later in the same direction. The full intro lasts 3.14 seconds.

- Call document.querySelector('rowwad-bilingual').replay() to replay.
- Hover or touch and hold the symbol, Arabic line, or English line independently. The galaxy fades in over 340 ms and out over 480 ms. Letter spacing stays interactive while the texture is confined to the glyphs.
- intro="off" skips automatic playback. interactive="off" disables the galaxy. motion="off" and system reduced motion show the completed logo without animation.
- label="" hides the artwork from assistive technology when an adjacent label already identifies it.
- For dark surfaces set --rowwad-start: #da91ff and --rowwad-end: #a582ff on the element.

The component and static SVG use smooth glyph outlines generated from Dubai Regular with a subtle matching stroke to increase weight. This is the closest match found by comparing both scripts with the supplied PNG. The source font was not independently confirmed. The Arabic joining strokes and placement were adjusted to the reference. The separate rowwad-editable.svg uses live text and requires Dubai Regular installed locally. The following deployment notes apply to the animated component. No fonts, network requests or third-party packages are required at runtime. The galaxy uses a generated data URL, so sites with a strict Content Security Policy should allow data: in img-src.
