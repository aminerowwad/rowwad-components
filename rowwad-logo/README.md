# Rowwad animated logo

Open index.html in a modern browser. It works offline and contains a copy of the component. The controls and solid light and dark backgrounds belong only to the demo.

## Install

Copy rowwad-logo.js to your public assets folder. Load it once per page and place the element anywhere in your HTML.

```html
<script defer src="/assets/rowwad-logo.js"></script>
<rowwad-logo style="width: 144px" label="Rowwad"></rowwad-logo>
```

The element has a transparent background and defaults to 96px square. Use a CSS width or set --rowwad-size on a parent. To reserve space before the script loads, include this in your stylesheet.

```css
rowwad-logo { display: inline-block; width: var(--rowwad-size, 96px); aspect-ratio: 1; }
```

For a home link, give the link an accessible name and hide the decorative SVG from screen readers.

```html
<a href="/" aria-label="Rowwad home">
  <rowwad-logo label="" style="width: 52px"></rowwad-logo>
</a>
```

## Behavior

Automatic playback runs once per browser tab session for this version, on the first visible instance. Reloading or navigating to another page on the same origin shows the completed logo immediately. Replay remains available. The icon and bilingual versions keep independent session flags. If session storage is unavailable, playback is limited to once per page. The demo resets on a new session.

Use the deferred script in the page layout. No overlay, scroll lock or wait for animation completion is needed. Texture generation yields to browser rendering and input. The intro respects reduced motion.

- Four trails converge and the mark opens over 1.78 seconds.
- The four highlights appear with the symbol and travel outward as the arms unfold. The galaxy preview begins fading back to violet at 1.58 seconds over 380 ms. The full sequence lasts 2.27 seconds. The idle state uses the original violet gradient. Hover over the shape or touch and hold to crossfade to the full-size galaxy in 340 ms. The stars appear slightly later. On exit the rotation slows as the galaxy dissolves into the original gradient over 480 ms. Re-entering reverses the transition from its current position. Pointer position never steers the galaxy.
- intro="off" skips the automatic intro. interactive="off" shows the original plain violet gradient without the galaxy. motion="off" disables all animation.
- The system reduced-motion preference always takes priority. Rendering pauses offscreen and stops at rest.
- Call document.querySelector('rowwad-logo').replay() after registration to restart the intro.
- For a static image or a site without JavaScript, use rowwad-logo.svg.

## React and Next.js

Load the same deferred script once in your HTML layout or use Next Script with src="/assets/rowwad-logo.js". Place the file in public/assets. This wrapper works with TypeScript without declaring a custom JSX intrinsic element.

```tsx
import { createElement } from 'react';

export function RowwadLogo({ size = 96 }) {
  return createElement('rowwad-logo', {
    label: 'Rowwad',
    style: { display: 'inline-block', width: size, aspectRatio: '1' }
  });
}
```

The component uses an SVG silhouette, a locally generated 768px Canvas texture, Shadow DOM, IntersectionObserver and requestAnimationFrame. Sites with a strict Content Security Policy should allow data: in img-src for the galaxy texture. No build step, third-party libraries, fonts, or external network requests are required.
