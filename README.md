# Rowwad Components

[Browse the live gallery](https://aminerowwad.github.io/rowwad-components/)

A collection of web components from Rowwad. Each directory contains a demo that runs on GitHub Pages.

| Component | Demo | Source |
| --- | --- | --- |
| Leather 3D viewer | [Rotate and zoom](https://aminerowwad.github.io/rowwad-components/leather-viewer/) | [HTML and model-viewer](./leather-viewer/) |
| Atelier reader | [Open the book](https://aminerowwad.github.io/rowwad-components/atelier-reader/) | [Three.js reader](./atelier-reader/reader.js) and [ribbon physics](./atelier-reader/bookmark.js) |
| Rowwad icon | [View animation](https://aminerowwad.github.io/rowwad-components/rowwad-logo/) | [Component and setup](./rowwad-logo/) |
| Rowwad bilingual logo | [View animation](https://aminerowwad.github.io/rowwad-components/rowwad-bilingual/) | [Component and setup](./rowwad-bilingual/) |
| Web Summit announcement bar | [Preview bar](https://aminerowwad.github.io/rowwad-components/web-summit/#bar) | [Component and setup](./web-summit/) |
| Web Summit footer card | [Preview card](https://aminerowwad.github.io/rowwad-components/web-summit/#card) | [Component and setup](./web-summit/) |

## Run locally

Serve the repository root over HTTP with `python -m http.server 8000` and visit [localhost](http://localhost:8000/). The two logo demos run without dependencies. The book demos load their GLB assets on demand. Use a browser with WebGL 2 enabled.

## Edit the reader

Run `npm ci` and then `npm run build` after editing the JavaScript. The reader uses [copy.js](./atelier-reader/copy.js) for its six pages. Commit the generated `reader.min.js` alongside the edited source. GitHub Pages serves the root of the main branch.

## Add a component

Create a directory with its own `index.html`, assets and preview image. Use relative URLs so the demo works under the repository path. Add a link and preview to the root gallery and a row to the table above.

## Credits

The demos feature Susanna Clarke’s *Piranesi*, published by Bloomsbury. The book design was reconstructed from reference photographs. The reader contains original commentary on the novel.

No repository-wide license has been selected. Third-party libraries retain their own terms. See the [Three.js license](./atelier-reader/THREE-LICENSE.txt) and [model-viewer notice](./leather-viewer/model-viewer-LICENSE.txt).
