"use client";

import { compareSystems, type ColumnResult } from "@/lib/compare";

type CompareProps = {
  roadClosed: boolean;
  allowRoadCheck: boolean;
  constraintAwareEngine: boolean;
  onRoadClosed: (value: boolean) => void;
  onAllowRoadCheck: (value: boolean) => void;
  onConstraintAwareEngine: (value: boolean) => void;
};

function Column({ result }: { result: ColumnResult }) {
  return (
    <article className="compare-col">
      <h3>{result.title}</h3>
      <dl>
        <div className="spec">
          <dt>Request</dt>
          <dd>{result.request}</dd>
        </div>
        <div className="spec">
          <dt>Road status</dt>
          <dd>{result.roadStatus}</dd>
        </div>
        <div className="spec">
          <dt>Permission</dt>
          <dd>{result.permission}</dd>
        </div>
        <div className="spec">
          <dt>Tool</dt>
          <dd>{result.tool ?? "No tool call"}</dd>
        </div>
        <div className="spec">
          <dt>Observation</dt>
          <dd>{result.observation ?? "None"}</dd>
        </div>
        <div className="spec">
          <dt>Proposal</dt>
          <dd>{result.proposal}</dd>
        </div>
        <div className="spec">
          <dt>Revised route</dt>
          <dd>{result.revised ?? "Unchanged"}</dd>
        </div>
      </dl>
      <p>{result.explanation}</p>
    </article>
  );
}

export function Compare({
  roadClosed,
  allowRoadCheck,
  constraintAwareEngine,
  onRoadClosed,
  onAllowRoadCheck,
  onConstraintAwareEngine,
}: CompareProps) {
  const result = compareSystems({ roadClosed, allowRoadCheck, constraintAwareEngine });

  return (
    <section className="section section-mint" id="compare" tabIndex={-1}>
      <div className="wrap">
        <p className="eyebrow">Compare</p>
        <h2>Same engine, different surroundings</h2>
        <p className="section-lead">
          Both columns receive the same request. Only the harness can consult a simulated road service.
          The isolated model never sees a hidden closure.
        </p>

        <div className="compare-toolbar">
          <label className="toggle">
            <input
              type="checkbox"
              checked={roadClosed}
              onChange={(event) => onRoadClosed(event.target.checked)}
            />
            Road closed
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={allowRoadCheck}
              onChange={(event) => onAllowRoadCheck(event.target.checked)}
            />
            Allow road check
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={constraintAwareEngine}
              onChange={(event) => onConstraintAwareEngine(event.target.checked)}
            />
            Constraint-aware engine
          </label>
        </div>

        <div className="compare-grid">
          <Column result={result.isolated} />
          <Column result={result.harness} />
        </div>
      </div>
    </section>
  );
}
