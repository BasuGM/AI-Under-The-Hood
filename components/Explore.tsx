"use client";

import { PART_COPY, SELECTORS, captionKey } from "@/lib/parts";

type ExploreProps = {
  selected: string | null;
  progress: number;
  onSelect: (part: string) => void;
  onProgress: (value: number) => void;
  onReset: () => void;
};

export function Explore({ selected, progress, onSelect, onProgress, onReset }: ExploreProps) {
  const key = captionKey(selected);
  const copy = key ? PART_COPY[key] : null;

  return (
    <section className="section" id="explore" tabIndex={-1}>
      <div className="wrap explore-layout">
        <div>
          <p className="eyebrow">Explore</p>
          <h2>Open the car and name the parts</h2>
          <p className="section-lead">
            Select a part to move the camera, highlight the geometry and read the matching explanation.
            The same five controls work with a keyboard, a pointer or a tap.
          </p>
        </div>

        <div className="selector-row" role="group" aria-label="Car systems">
          {SELECTORS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={selected === id}
              onClick={() => onSelect(id)}
            >
              {id}
            </button>
          ))}
        </div>

        <div className="assemble">
          <label htmlFor="assembly">
            <span>Assembly</span>
            <span>{Math.round(progress * 100)}%</span>
          </label>
          <input
            id="assembly"
            type="range"
            min={0}
            max={100}
            value={Math.round(progress * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            aria-label="Assembly from closed to fully open"
            onChange={(event) => onProgress(Number(event.target.value) / 100)}
          />
          <div>
            <button className="btn btn-secondary" type="button" onClick={onReset}>
              Reset all
            </button>
          </div>
        </div>

        <article className="caption-card" aria-live="polite">
          {copy ? (
            <>
              <h3>{copy.title}</h3>
              <p>{copy.body}</p>
              <p>{copy.action}</p>
              {selected === "Prompt" ? (
                <p>
                  Instruction: <strong>Take me to Bengaluru and avoid tolls.</strong>
                </p>
              ) : null}
              {selected === "Tools" ? (
                <p>Sample observation returning to the model: Express is closed. Local remains open.</p>
              ) : null}
            </>
          ) : (
            <>
              <h3>Choose a part</h3>
              <p>
                Body opens the shell. Context selects the windshield explanation. Wheels return to the
                harness explanation.
              </p>
            </>
          )}
        </article>

        <ul className="flow-legend">
          <li>Input feeds the prompt</li>
          <li>The model proposes</li>
          <li>The harness checks and calls tools</li>
          <li>Observations return to the model</li>
        </ul>

        <p className="note">
          Prompts are part of model input. The data pack is symbolic. Compute supplies the energy for a
          call. The destination is the goal. A proposed route is an output. Executing the trip requires
          additional capabilities.
        </p>
      </div>
    </section>
  );
}
