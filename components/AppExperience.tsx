"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import CarStage from "@/components/CarStageLoader";
import { Compare } from "@/components/Compare";
import { Drive } from "@/components/Drive";
import { Explore } from "@/components/Explore";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Learn } from "@/components/Learn";
import { withBasePath } from "@/lib/base-path";
import type { ContextPresetId } from "@/lib/context-window";
import { HIDDEN_WHEN_CLOSED, isWheel, type SelectorId } from "@/lib/parts";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export function AppExperience() {
  const reducedMotion = useReducedMotion();
  const [opened, setOpened] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState(0);
  const [roadClosed, setRoadClosed] = useState(false);
  const [allowRoadCheck, setAllowRoadCheck] = useState(true);
  const [constraintAwareEngine, setConstraintAwareEngine] = useState(false);
  const [preset, setPreset] = useState<ContextPresetId>("32k");
  const animation = useRef<number | null>(null);
  const progressRef = useRef(0);

  progressRef.current = progress;

  const stopAnimation = () => {
    if (animation.current !== null) {
      cancelAnimationFrame(animation.current);
      animation.current = null;
    }
  };

  const animateProgress = useCallback(
    (to: number) => {
      stopAnimation();
      if (reducedMotion) {
        setProgress(to);
        return;
      }
      const from = progressRef.current;
      const start = performance.now();
      const duration = 900;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - (1 - t) ** 3;
        setProgress(from + (to - from) * eased);
        if (t < 1) animation.current = requestAnimationFrame(tick);
        else animation.current = null;
      };
      animation.current = requestAnimationFrame(tick);
    },
    [reducedMotion],
  );

  useEffect(() => () => stopAnimation(), []);

  const applyProgress = (value: number) => {
    stopAnimation();
    setProgress(value);
    if (value < 0.12) {
      setOpened(false);
      setSelected((current) => (current && HIDDEN_WHEN_CLOSED.has(current) ? null : current));
    } else {
      setOpened(true);
    }
  };

  const openCar = () => {
    setOpened(true);
    setSelected("Model");
    animateProgress(1);
    const explore = document.getElementById("explore");
    if (explore) {
      const rect = explore.getBoundingClientRect();
      if (rect.top > window.innerHeight - 96) {
        explore.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    }
  };

  const resetView = () => {
    setResetToken((value) => value + 1);
  };

  const resetAll = () => {
    stopAnimation();
    setOpened(false);
    setProgress(0);
    setSelected(null);
    setResetToken((value) => value + 1);
  };

  const pick = (part: string) => {
    if (part === "Body") {
      const nextOpen = progressRef.current < 0.5;
      setOpened(nextOpen);
      setSelected(nextOpen ? "Body" : null);
      animateProgress(nextOpen ? 1 : 0);
      return;
    }
    if (part === "Context") {
      setOpened(true);
      setSelected("Context");
      if (progressRef.current < 0.4) animateProgress(1);
      return;
    }
    if (isWheel(part)) {
      setSelected("Harness");
      return;
    }
    if (HIDDEN_WHEN_CLOSED.has(part) && progressRef.current < 0.35) {
      setOpened(true);
      animateProgress(1);
    }
    setSelected(part);
  };

  const selectPart = (part: SelectorId | string) => {
    pick(part);
  };

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <section className={`hero${opened ? " is-open" : ""}`} id="top">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <h1>AI under the hood</h1>
              <p className="lead">
                Give two cars the same engine and the same destination. What changes when only one can
                check the road ahead?
              </p>
              <div className="hero-actions hero-actions-desktop">
                <button className="btn btn-hero" type="button" onClick={openCar}>
                  Open the car
                </button>
                <button className="btn btn-ghost" type="button" onClick={resetView}>
                  Reset view
                </button>
              </div>
              <p className="drag-hint drag-hint-desktop">
                Drag to rotate. On a phone, use two fingers so the page can still scroll.
              </p>
            </div>
            <div className="stage-column">
              <CarStage
                src={withBasePath("/models/Car.glb")}
                previewSrc={withBasePath("/models/Car-preview.png")}
                progress={progress}
                selected={selected}
                opened={opened}
                flowActive={opened}
                resetToken={resetToken}
                reducedMotion={reducedMotion}
                onPick={pick}
              />
              <div className="hero-actions hero-actions-mobile">
                <button className="btn btn-hero" type="button" onClick={openCar}>
                  Open the car
                </button>
                <button className="btn btn-ghost" type="button" onClick={resetView}>
                  Reset view
                </button>
              </div>
              <p className="drag-hint drag-hint-mobile">
                Drag to rotate. Use two fingers so the page can still scroll.
              </p>
            </div>
          </div>
        </section>

        <Explore
          selected={selected}
          progress={progress}
          onSelect={selectPart}
          onProgress={applyProgress}
          onReset={resetAll}
        />
        <Compare
          roadClosed={roadClosed}
          allowRoadCheck={allowRoadCheck}
          constraintAwareEngine={constraintAwareEngine}
          onRoadClosed={setRoadClosed}
          onAllowRoadCheck={setAllowRoadCheck}
          onConstraintAwareEngine={setConstraintAwareEngine}
        />
        <Drive reducedMotion={reducedMotion} />
        <Learn preset={preset} onPreset={setPreset} />
      </main>
      <Footer />
    </>
  );
}
