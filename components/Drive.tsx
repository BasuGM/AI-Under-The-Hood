"use client";

import { useEffect, useMemo, useState } from "react";
import {
  RELAX_OPTIONS,
  ROUTES,
  driveSteps,
  planDrive,
  type Closures,
  type DriveScenario,
  type RelaxId,
  type RouteId,
} from "@/lib/drive";

type DriveProps = {
  reducedMotion: boolean;
};

const PATHS: Record<RouteId, string> = {
  express: "M78 292 C 150 250, 210 210, 268 168 S 360 92, 422 58",
  local: "M78 292 C 120 270, 150 230, 188 214 S 270 188, 318 150 S 390 96, 422 58",
  detour: "M78 292 C 70 230, 96 176, 148 150 S 250 128, 312 108 S 390 78, 422 58",
};

export function Drive({ reducedMotion }: DriveProps) {
  const [scenario, setScenario] = useState<DriveScenario>("bengaluru");
  const [roadChecks, setRoadChecks] = useState(true);
  const [closures, setClosures] = useState<Closures>({
    express: false,
    local: false,
    detour: false,
  });
  const [relax, setRelax] = useState<RelaxId | null>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const plan = useMemo(
    () => planDrive({ scenario, roadChecks, closures, relax }),
    [scenario, roadChecks, closures, relax],
  );
  const steps = useMemo(() => driveSteps(plan, roadChecks), [plan, roadChecks]);

  useEffect(() => {
    setRelax(null);
    setStep(0);
    setPlaying(false);
  }, [scenario, roadChecks, closures.express, closures.local, closures.detour]);

  useEffect(() => {
    if (!playing) return;
    if (reducedMotion) {
      setStep(steps.length - 1);
      setPlaying(false);
      return;
    }
    if (step >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStep((value) => value + 1), 900);
    return () => window.clearTimeout(timer);
  }, [playing, step, steps.length, reducedMotion]);

  const marker = plan.selected ? PATHS[plan.selected] : null;

  return (
    <section className="section" id="drive" tabIndex={-1}>
      <div className="wrap">
        <p className="eyebrow">Drive</p>
        <h2>One trip, three routes</h2>
        <p className="section-lead">
          The map is original and illustrative. Times assume an 08:00 departure. The car marker moves
          only when you press Play.
        </p>

        <div className="drive-toolbar">
          <button className="btn btn-secondary" type="button" onClick={() => setScenario("somewhere")}>
            Drive somewhere
          </button>
          <button className="btn btn-primary" type="button" onClick={() => setScenario("bengaluru")}>
            Drive to Bengaluru
          </button>
          <button className="btn btn-secondary" type="button" onClick={() => setScenario("constraints")}>
            Avoid tolls and arrive by 16:30
          </button>
        </div>

        <div className="drive-toolbar">
          <label className="toggle">
            <input
              type="checkbox"
              checked={roadChecks}
              onChange={(event) => setRoadChecks(event.target.checked)}
            />
            Road checks
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={closures.express}
              onChange={(event) =>
                setClosures((current) => ({ ...current, express: event.target.checked }))
              }
            />
            Close Express
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={closures.local}
              onChange={(event) =>
                setClosures((current) => ({ ...current, local: event.target.checked }))
              }
            />
            Close Local
          </label>
        </div>

        <div className="drive-layout">
          <div>
            <div className="map-frame">
              <svg viewBox="0 0 500 340" role="img" aria-labelledby="map-title map-desc">
                <title id="map-title">Illustrative route map from Dharwad to Bengaluru</title>
                <desc id="map-desc">
                  Three labelled routes connect Dharwad and Bengaluru. The selected route is drawn in
                  spruce green.
                </desc>
                <rect width="500" height="340" fill="#e3faf2" />
                {(Object.keys(PATHS) as RouteId[]).map((id) => (
                  <path
                    key={id}
                    d={PATHS[id]}
                    fill="none"
                    stroke={plan.selected === id ? "#008254" : "#b7ecda"}
                    strokeWidth={plan.selected === id ? 6 : 4}
                    strokeLinecap="round"
                  />
                ))}
                {marker && playing ? (
                  <circle r="8" fill="#00482f">
                    <animateMotion dur="2.4s" repeatCount="indefinite" path={marker} />
                  </circle>
                ) : null}
                {marker && !playing && step === steps.length - 1 ? (
                  <circle r="8" fill="#00482f">
                    <animateMotion dur="0.01s" fill="freeze" path={marker} />
                  </circle>
                ) : null}
                <circle cx="78" cy="292" r="7" fill="#00482f" />
                <circle cx="422" cy="58" r="7" fill="#008254" />
                <text x="92" y="314" fill="#000" fontSize="14" fontWeight="700">
                  Dharwad
                </text>
                <text x="348" y="42" fill="#000" fontSize="14" fontWeight="700">
                  Bengaluru
                </text>
                <text x="318" y="168" fill="#3d4045" fontSize="12">
                  Express
                </text>
                <text x="214" y="248" fill="#3d4045" fontSize="12">
                  Local
                </text>
                <text x="108" y="118" fill="#3d4045" fontSize="12">
                  Detour
                </text>
              </svg>
            </div>
            <p className="map-caption">Illustrative routes and times</p>
          </div>

          <div>
            <table className="route-table">
              <thead>
                <tr>
                  <th>Route</th>
                  <th>Time</th>
                  <th>Toll</th>
                  <th>Arrival</th>
                </tr>
              </thead>
              <tbody>
                {Object.values(ROUTES).map((route) => (
                  <tr key={route.id} className={plan.selected === route.id ? "is-active" : undefined}>
                    <td>{route.name}</td>
                    <td>{route.hours} h</td>
                    <td>{route.toll ? "Yes" : "No"}</td>
                    <td>{route.arrival}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p aria-live="polite">{plan.explanation}</p>
            {plan.impossible && scenario === "constraints" ? (
              <div className="drive-toolbar">
                {RELAX_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    className="btn btn-secondary"
                    type="button"
                    onClick={() => setRelax(option.id)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="stepper">
          {steps.map((item, index) => (
            <div key={item.id} className={`step${index === step ? " is-active" : ""}`}>
              <div className="step-index">{index + 1}</div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="stepper-controls">
          <button type="button" onClick={() => setPlaying(true)}>
            Play
          </button>
          <button type="button" onClick={() => setPlaying(false)}>
            Pause
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((value) => Math.min(steps.length - 1, value + 1));
            }}
          >
            Step
          </button>
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setPlaying(true);
            }}
          >
            Replay
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep(0);
            }}
          >
            Reset
          </button>
        </div>
        <p className="live" aria-live="polite">
          {steps[step]?.title}. {plan.announcement}
        </p>
      </div>
    </section>
  );
}
