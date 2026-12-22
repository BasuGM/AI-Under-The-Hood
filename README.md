# AI Under the Hood

![Node.js 22](https://img.shields.io/badge/Node.js-22-43853D?logo=nodedotjs&logoColor=white)
![Next.js 15](https://img.shields.io/badge/Next.js-15-111827?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.188-000000?logo=threedotjs&logoColor=white)
![React Three Fiber](https://img.shields.io/badge/React_Three_Fiber-9-087EA4)
[![Next.js CI](https://github.com/BasuGM/AI-Under-The-Hood/actions/workflows/nextjs.yml/badge.svg)](https://github.com/BasuGM/AI-Under-The-Hood/actions/workflows/nextjs.yml)

**Same engine. Different surroundings.** AI Under the Hood is an interactive explainer of what a harness does, told with one car and a trip from Dharwad to Bengaluru.

- **Open the car.** Lift the shell, name the parts, and see how input, prompt, model, harness and tools fit together.
- **Compare two systems.** Give an isolated model and a harnessed model the same request, then close a road or deny a tool check.
- **Drive a scenario.** Choose a route, apply constraints, and step through request, context, proposal, tool, observation and revised answer.
- **Look through the windshield.** Pack a newest-first document stack into a context window and see what stays out of view.

![AI Under the Hood home page with a spruce gradient, headline, and a pearl 3D car](docs/images/hero.jpg)

**Home.** The landing page introduces the analogy and shares one 3D car stage with the explorer below.

**Live site:** [https://basugm.github.io/AI-Under-The-Hood/](https://basugm.github.io/AI-Under-The-Hood/)

## Quick start

Use Node.js 22 or later. Python 3 serves the static export locally.

```sh
npm ci
npm run dev
```

Open [AI Under the Hood in development](http://127.0.0.1:3000). Build and preview the production export with these commands.

```sh
npm run build
npm run serve
```

Open [the static preview](http://127.0.0.1:8080/). The build writes the site to `out/`. Use a static host with directory indexes for the trailing-slash routes. The GLB, preview image and self-hosted Montserrat files are bundled for offline use after the build.

## Screens

![Opened 3D car with the shell lifted to reveal the engine, cabin and wheels](docs/images/explore-open.jpg)

**Explore.** Open the car, drag to rotate, and select Input, Prompt, Model, Harness or Tools. The camera, highlight, caption and assembly slider stay in sync.

![Explore controls with the Model selector pressed and the assembly slider at 100 percent](docs/images/explore.jpg)

**Part controls.** Keyboard, pointer and tap all reach the same five selectors. Body opens the shell. Context selects the windshield explanation. Wheels return to the harness.

![Compare columns showing an isolated model that still proposes Express beside a harness that revised the route to Local](docs/images/compare.jpg)

**Compare.** Both columns receive the same request. Only the harness can consult a simulated road service. The isolated model never sees a hidden closure.

![Drive section with an illustrative Dharwad to Bengaluru map, route table and scenario buttons](docs/images/drive.jpg)

**Drive.** Choose a scenario, close a route, or relax a constraint. The six-stage stepper explains the trip without presenting private model reasoning. The marker moves only when you press Play.

![Learn section with a windshield metaphor, 32K context preset and a newest-first document stack](docs/images/learn.jpg)

**Learn.** Switch context presets and watch whole documents enter or leave the window after a 1K response reserve. Token counts here are illustrative.

## Stack

| Area | Tools |
| --- | --- |
| Application | Next.js App Router, React, Node.js |
| Language and styling | TypeScript, CSS variables, self-hosted Montserrat |
| 3D stage | Three.js, React Three Fiber, Drei, GLB |
| Simulations | Pure TypeScript modules for compare, drive and context packing |
| Testing and delivery | ESLint, Vitest, GitHub Actions, GitHub Pages |

## Architecture

The page is a static Next.js export. Educational copy lives in HTML. The 3D canvas is a single client stage. Route, permission and context rules live in pure modules so they can be tested without WebGL.

```mermaid
flowchart TB
  Browser[Browser]
  Page[Static Next.js page]
  Header[Header and section anchors]
  Stage[Shared CarStage canvas]
  Explore[Explore controls]
  Compare[Compare columns]
  Drive[Drive map and stepper]
  Learn[Learn windshield]
  Sims[Pure simulation modules]
  Assets[Car.glb, preview image, fonts]

  Browser --> Page
  Page --> Header
  Page --> Stage
  Page --> Explore
  Page --> Compare
  Page --> Drive
  Page --> Learn
  Explore --> Stage
  Compare --> Sims
  Drive --> Sims
  Learn --> Sims
  Stage --> Assets
```

One canvas serves both the hero and the explorer. `Car-preview.png` holds the reserved stage while WebGL loads. If WebGL is unavailable, the preview and HTML controls remain usable.

```mermaid
flowchart LR
  Load[Reserve stage height]
  Preview[Show Car-preview.png]
  Detect{WebGL available?}
  Canvas[Mount one R3F canvas]
  Fallback[Keep preview and HTML controls]
  Ready[Fade preview after first frame]

  Load --> Preview --> Detect
  Detect -->|yes| Canvas --> Ready
  Detect -->|no| Fallback
```

## How a harness changes the trip

The car is a teaching model. The engine stands for the model. The chassis stands for the harness: context, permissions, tools and the loop that returns observations.

```mermaid
flowchart LR
  Input[Input pack]
  Prompt[Prompt]
  Model[Model]
  Harness[Harness]
  Tools[Tools]
  Answer[Revised answer]

  Input --> Prompt --> Model
  Model -->|proposal or tool call| Harness
  Harness -->|permission check| Tools
  Tools -->|observation| Harness
  Harness --> Model
  Harness --> Answer
```

Named GLB groups stay intact: `Harness`, `Body`, `Context`, `Model`, `Input`, `Prompt`, `Tools`, `FrontNear`, `FrontFar`, `RearNear` and `RearFar`. Runtime detailing adds cabin seats, a steering wheel and headlamp glows without renaming those groups.

## Drive loop

Drive uses a fixed 08:00 timetable. Express takes 6 hours and arrives at 14:00. Local takes 8 hours and arrives at 16:00. Detour takes 9 hours and arrives at 17:00. The map is original and illustrative.

```mermaid
flowchart TD
  Request[Request]
  Context[Prepare context]
  Propose[Model proposes a route]
  Check{Road checks allowed?}
  Tool[Simulated road check]
  Observe[Observation]
  Revise[Revised answer]
  Skip[Keep the proposal]

  Request --> Context --> Propose --> Check
  Check -->|yes| Tool --> Observe --> Revise
  Check -->|no| Skip
```

“Drive somewhere” leaves the car parked. “Drive to Bengaluru” picks the fastest available route and discloses that default. “Avoid tolls and arrive by 16:30” keeps Local unless a closure makes both constraints impossible, in which case the page asks you to relax a constraint.

## Context packing

Learn uses a newest-first, whole-document policy. A document stays out if it does not fit in the remaining budget after the 1K reserve. A larger window can show more documents in one call. It does not guarantee recall or accuracy. Saved memory is a separate store.

```mermaid
flowchart TD
  Preset[Choose 4K, 32K, 128K or 1M]
  Budget[Subtract 1K response reserve]
  Newest[Take the newest whole document]
  Fits{Does it fit?}
  Include[Show it in the windshield]
  Stop[Leave older documents out]

  Preset --> Budget --> Newest --> Fits
  Fits -->|yes| Include --> Newest
  Fits -->|no| Stop
```

## Verification

```sh
node check-rig.mjs
npm run lint
npm run typecheck
npm test
npm run build
```

`check-rig.mjs` confirms the 11 named groups and the explode offsets. Unit tests cover camera fitting, compare closures and permission denial, drive constraints and relaxation, and context packing boundaries.

## GitHub Actions and Pages

[Next.js CI](.github/workflows/nextjs.yml) checks the rig, then runs lint, type checks, unit tests and the static build on pushes and pull requests to `main`. It verifies both origin-root and Pages project-path builds, including the GLB, preview image and fonts.

[Deploy AI Under the Hood to Pages](.github/workflows/pages.yml) builds `out/` with GitHub Pages’ configured base path and deploys it through the `github-pages` environment. It runs on pushes to `main` and can also be run manually from that branch. The repository’s Pages source is set under **Settings → Pages → Build and deployment → Source → GitHub Actions**. [GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

To preview the project-site export locally, pass the same path to the build and server.

```sh
NEXT_PUBLIC_BASE_PATH=/AI-Under-The-Hood npm run build
NEXT_PUBLIC_BASE_PATH=/AI-Under-The-Hood npm run serve
```

Open [the project-site preview](http://127.0.0.1:8080/AI-Under-The-Hood/). For an origin-root export, omit the variable from both commands. Set `PORT` to choose a different local preview port.

## Asset notes

- `Car.glb`, `Car-preview.png`, `car-rig.mjs` and `build_car.py` are the supplied kit originals.
- Gotham was not supplied, so the site self-hosts Montserrat 300/500/700.
- Runtime lighting is independent of the Blender preview.
- There is no model API, backend, map API or live routing. Every road check is simulated.
