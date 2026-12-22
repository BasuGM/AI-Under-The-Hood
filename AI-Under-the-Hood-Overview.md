# AI Under the Hood

An interactive explainer for someone who has used a chatbot and wonders why the same model behaves differently inside a coding agent. Give them one car, one trip from Dharwad to Bengaluru and a few decisions they can change. Within a minute they should be able to explain what a harness does.

## Product and navigation

Build one responsive, static Next.js App Router page with real anchors #explore, #compare, #drive and #learn. Keep active section and focus in sync, support back navigation, and put a skip link before the header. No account, paid services, model API, backend, map API or live routing. Use React, strict TypeScript, CSS variables or Tailwind, Three.js, React Three Fiber and Drei. Keep simulation logic pure and testable.

## Opening composition

A white header with an original wordmark, four anchor links and a compact mobile menu. The hero uses a spruce-to-forest gradient, white copy on the left and the pearl car on the right. Use a 5/7 split at desktop. Allow the car to occupy most of its column with a soft contact shadow, readable silhouette and generous wheel clearance. On phones stack title, car and control in that order. Avoid duplicate canvases. Reuse this same stage as the explorer, transitioning to a pale mint background when opened.

**Headline** — AI under the hood

**Lead** — Give two cars the same engine and the same destination. What changes when only one can check the road ahead?

**Primary action** — OPEN THE CAR. Reveal the internals, select Engine and bring the explanation into view. Use a white button with green ink on the gradient. Provide Reset view and a visible drag hint.

## Explore

Below the stage, show five short selector buttons in one desktop row. On phones use a wrapping grid. Selecting any item synchronises highlight, camera, caption and active button. Keep explanations in accessible HTML. Offer a labelled 0–100% assembly slider and Reset all. Opening an internal part raises the shell. Manually closing the shell clears hidden selections.

| Selector | GLB group | Explanation and action |
|---|---|---|
| Input | Input | The trip details you supply, such as starting point and departure time. Highlight the pack as a visual container for data. |
| Prompt | Prompt | Your instruction, such as “Take me to Bengaluru and avoid tolls.” Highlight the control unit and show the actual instruction. |
| Model | Model | The engine represents the learned ability to interpret the request and propose an answer or a tool call. |
| Harness | Harness | The chassis represents the software around the model. It provides context, checks permissions, runs tools and returns results. Illuminate the connections. |
| Tools | Tools | Sensors stand for capabilities such as checking a road closure. Show a sample observation returning to the model. |

Body opens the shell. Context selects a windshield explanation. Wheels return to the harness explanation. Use a small note to clarify that prompts are part of model input, the data pack is symbolic, compute supplies energy, and the destination is the goal. A proposed route is an output. Executing the trip requires additional capabilities.

## Compare

Two aligned columns, same engine and request. Start with a model that can propose a route from supplied information and a harness that can additionally consult a simulated road service. Toggle “Road closed” and “Allow road check”. With a closure and access, show the check, observation and revised route. Without access show “Road status unknown”. With access denied explain the permission decision. Never silently give the isolated model the hidden closure state. Include an optional second engine setting with a clearly scripted difference, such as handling two constraints. Keep all other variables fixed when comparing. Avoid invented model scores or measured performance claims.

## Drive

Use one original SVG map with labelled endpoints and three routes. Display “Illustrative routes and times” beside the map. Example fixture for an 08:00 departure follows.

| Route | Time | Toll | Arrival |
|---|---|---|---|
| Express | 6 h | Yes | 14:00 |
| Local | 8 h | No | 16:00 |
| Detour | 9 h | No | 17:00 |

- “Drive somewhere” requests a destination and leaves the car parked.
- “Drive to Bengaluru” picks the fastest available route. Disclose the fastest-route default.
- “Avoid tolls and arrive by 16:30” retains Bengaluru, selects Local and explains why. Close Local with road checks enabled to demonstrate that no route satisfies both constraints. Offer an explicit choice to relax a constraint.
- Carry the selected scenario into a stepper with Request → Prepare context → Model → Optional tool → Observation → Revised answer. Animate the marker only on Play. Support Pause, Step, Replay and Reset. Announce results in text. Avoid presenting private reasoning.

## Learn

Show a windshield with a simple distance mask and 4K, 32K, 128K, 1M presets. Pair it with a visible stack of example documents of 2K, 8K, 40K and 100K tokens. Show what fits using a stated newest-first whole-document policy and a 1K response reserve. Label counts as illustrative. Explain that context limits the information available in a call, visibility is a metaphor, and larger context does not guarantee recall or accuracy. Distinguish saved memory from context. Close with short FAQs on the same model in two apps, tool permissions and the analogy’s limits. End with a forest footer and Back to top.

## Visual standard

Use DESIGN-nerdwallet.md as the visual authority. Use original branding and educational copy. Follow its white → green hero → white → mint → white rhythm. Use #008254 controls, #00482f dark surfaces, #effcf8 panels, #ebebec hairlines and lime only for restrained emphasis. Use a 1200px maximum container, 40px desktop gutters scaling to 24px and 16px. Apply 4/8/12/16/20/24/32/40 spacing tokens. Combine two 40px units for major desktop breaks. Align header, hero, tables and section starts. Use 2px button corners and 16px filled-button padding. Prefer flat sections to floating panels.

Use licensed Gotham if supplied, otherwise self-host Montserrat 300/500/700. Set desktop title 52/1.15, section headings 36/1.2, subheads 20/1.3, lead 18/1.5, body 16/1.5 and controls 14/1.2 bold. Reduce title to 34–38px on phones. Check optical alignment, text wraps, contrast and line lengths. Keep reading columns near 65 characters.

Use 150–200ms control feedback, 450–650ms camera easing and roughly 900ms shell separation. Direct manipulation tracks the pointer immediately. Cancel stale transitions on a new action. Respect reduced motion with instant poses. Keep page scrolling usable over the mobile canvas.

## Delivery and checks

Read 3D-Guide.md for the asset contract. Use one lazy client canvas, on-demand rendering, capped DPR, local assets and inexpensive lighting. Target smooth operation on an 8 GB M1 Air. Pause offscreen work. Use the preview and fully functional HTML controls when WebGL fails. Reserve stage height during loading.

Check 360, 390, 768, 1024 and 1440px widths. Inspect assembled, halfway and fully open states. Verify camera framing, keyboard-only use, visible focus, 44px targets, contrast, reduced motion, no clipped labels or horizontal overflow, mobile stacked comparisons and no blank canvas. Test every route, access denial, impossible constraints, token boundaries and repeated resets. Run lint, typecheck, tests and production build. Verify a static subpath deployment loads the GLB and fonts. Report what was actually tested and any remaining limitations.
