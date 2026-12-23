# The Loop

A JavaScript course drawn as a transit map: ten lines and 87 stations, from your first line of code through the core language, async code, the browser and the DOM, tooling, TypeScript, Node.js, frameworks and capstone projects.

Live: https://naturallmgw.github.io/learn-javascript/

- Built with Astro and MDX; deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.
- Lessons are `src/pages/lessons/*.mdx`; the map is `src/data/curriculum.js`.
- Labs run in the reader's browser: console labs in a Web Worker (`src/scripts/runtime.js`), page labs in a sandboxed frame (`src/scripts/page.js`).
- `node tools/check.mjs` runs every lab and challenge (console code in a Node worker, pages in jsdom) and checks each lesson's sections, figure, quiz and exercises.
- Figures are drawn by the scripts in `tools/figs/` into `src/figs/`.
- Progress ("Mark visited") is kept in the browser under `js-done` and synced to an NLM Learn account by https://naturallmgw.github.io/sync.js.
