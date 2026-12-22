import { cameras } from "@/car-rig.mjs";
import type { Vec3 } from "./camera-fit";

export type CameraIntent =
  | "hero"
  | "open"
  | "Input"
  | "Prompt"
  | "Model"
  | "Harness"
  | "Tools"
  | "Context"
  | "Body";

const DIRECTIONS: Record<CameraIntent, Vec3> = {
  hero: cameras.hero.eye,
  open: cameras.open.eye,
  Input: [-5.2, 2.8, 6.4],
  Prompt: [3.4, 2.4, 5.2],
  Model: cameras.engine.eye,
  Harness: [5.6, 2.1, 7.2],
  Tools: [2.2, 1.8, 6.8],
  Context: [1.4, 4.8, 6.2],
  Body: cameras.open.eye,
};

const TARGETS: Record<CameraIntent, Vec3> = {
  hero: cameras.hero.target,
  open: cameras.open.target,
  Input: [-1.2, 0.95, 0],
  Prompt: [0.38, 0.95, 0],
  Model: [1.35, 1.05, 0],
  Harness: [0, 0.7, 0],
  Tools: [0.05, 0.85, 0.9],
  Context: [-0.2, 1.7, 0],
  Body: cameras.open.target,
};

export function intentForSelection(
  selected: string | null,
  opened: boolean,
): CameraIntent {
  if (!opened && !selected) return "hero";
  if (!selected) return opened ? "open" : "hero";
  if (selected === "Wheels" || selected.startsWith("Front") || selected.startsWith("Rear")) {
    return "Harness";
  }
  if (selected in DIRECTIONS) return selected as CameraIntent;
  return opened ? "open" : "hero";
}

export function cameraIntent(intent: CameraIntent): { direction: Vec3; target: Vec3 } {
  return { direction: DIRECTIONS[intent], target: TARGETS[intent] };
}
