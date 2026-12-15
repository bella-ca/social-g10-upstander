# Global Housing Crisis: Upstander Quiz

A grade 10 Social Studies Upstander project about **Article 25** of the Universal Declaration of Human Rights: the right to an adequate standard of living, including housing.

Visitors scan a QR code and:

1. Answer six timed, multiple-choice questions about the housing crisis worldwide. Faster answers score more points.
2. Explore a world map with pins on seven countries. Tap one to see its housing situation and photos.
3. Answer "But why is it like this?" for each country. Every answer reveals a short explanation.
4. See their final score, why it matters, and how to help.

| Best housing | In between | Worst housing |
| --- | --- | --- |
| Japan (Asia), Morocco (Africa), Costa Rica (North America) | Canada | Bangladesh (Asia), Nigeria (Africa), Mexico (North America) |

## Editing the content

All questions, answers and country facts live in [`js/data.js`](js/data.js). In each question, `correct` is the index of the right answer, counting from 0. Country photos are in `assets/img/`.

## Running it

It's a static site with no build step. Open `index.html` through any web server, for example:

```bash
python3 -m http.server 8000
```

To put it online, turn on **GitHub Pages** (Settings → Pages → deploy from the `main` branch, root folder). The "Show QR code" button on the start screen makes a QR code for whatever address the site is served from.

The map uses [D3](https://d3js.org/) and [world-atlas](https://github.com/topojson/world-atlas), loaded from jsDelivr.
