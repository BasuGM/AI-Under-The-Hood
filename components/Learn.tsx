"use client";

import { CONTEXT_PRESETS, packContext, type ContextPresetId } from "@/lib/context-window";

type LearnProps = {
  preset: ContextPresetId;
  onPreset: (preset: ContextPresetId) => void;
};

export function Learn({ preset, onPreset }: LearnProps) {
  const packed = packContext(preset);
  const visibleShare = packed.budget === 0 ? 0 : packed.used / packed.budget;

  return (
    <section className="section section-mint" id="learn" tabIndex={-1}>
      <div className="wrap">
        <p className="eyebrow">Learn</p>
        <h2>Context is a windshield, not a memory palace</h2>
        <p className="section-lead">
          Token counts here are illustrative. A larger window can show more documents in one call. It
          does not guarantee recall or accuracy. Saved memory is a separate store the harness may
          retrieve later.
        </p>

        <div className="learn-toolbar preset-row" role="group" aria-label="Context presets">
          {CONTEXT_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={preset === item.id}
              onClick={() => onPreset(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="learn-layout">
          <div>
            <div className="windshield" aria-hidden="true">
              <div className="windshield-sky" />
              <div className="windshield-road" />
              <div className="windshield-docs">
                {packed.documents.map((document) => (
                  <span key={document.id} className={document.fits ? "is-in" : "is-out"}>
                    {document.title}
                  </span>
                ))}
              </div>
              <div
                className="windshield-mask"
                style={{ height: `${Math.max(12, (1 - visibleShare) * 78)}%` }}
              />
            </div>
            <p className="map-caption">
              Visibility is a metaphor. The mask stands for how much of the document stack fits after a
              1K response reserve.
            </p>
          </div>
          <div className="doc-stack">
            {packed.documents.map((document) => (
              <div key={document.id} className={`doc${document.fits ? "" : " is-out"}`}>
                <div>
                  <strong>{document.title}</strong>
                  <div>{document.reason}</div>
                </div>
                <div>{document.tokens / 1000}K</div>
              </div>
            ))}
            <p>
              Budget {packed.budget.toLocaleString()} tokens after reserve. Used{" "}
              {packed.used.toLocaleString()}.
            </p>
          </div>
        </div>

        <div className="faq">
          <h2>Questions this analogy can answer</h2>
          <details>
            <summary>Why does the same model behave differently in two apps?</summary>
            <p>
              The engine can be identical. The harness around it can supply different context, tools,
              permissions and stopping rules. That surrounding software changes what the model is
              allowed to see and do.
            </p>
          </details>
          <details>
            <summary>What do tool permissions change?</summary>
            <p>
              A tool can return a fresh observation, such as a road closure. If the harness denies the
              tool, the model must work from supplied information and should report that the road
              status is unknown.
            </p>
          </details>
          <details>
            <summary>Where does the car analogy stop?</summary>
            <p>
              A model is not an engine, and a prompt is not a steering wheel. The car is a teaching
              picture. It does not describe hidden reasoning, and it does not measure model quality.
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}
