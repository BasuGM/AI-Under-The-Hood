import type { Object3D } from "three";
import { offsets } from "@/car-rig.mjs";

type XYZ = [number, number, number];

const SHELL = new Set(["Body", "Context"]);
const INTERNALS = new Set(["Model", "Input", "Prompt", "Tools"]);

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function staggeredAmount(name: string, progress: number): number {
  const t = clamp01(progress);
  if (SHELL.has(name)) return smoothstep(0, 0.58, t);
  if (INTERNALS.has(name)) return smoothstep(0.38, 1, t);
  if (name.startsWith("Front") || name.startsWith("Rear")) return smoothstep(0.12, 0.82, t);
  return t;
}

export function bindStaggeredCar(root: Object3D): (progress: number) => void {
  const parts = Object.entries(offsets).map(([key, delta]) => {
    const node = root.getObjectByName(key);
    if (!node) throw new Error(`Missing Car.glb group ${key}`);
    node.userData.part = key;
    return { node, delta: delta as XYZ, base: node.position.clone() };
  });

  return (progress: number) => {
    for (const { node, delta, base } of parts) {
      const t = staggeredAmount(node.name, progress);
      node.position.set(base.x + t * delta[0], base.y + t * delta[1], base.z + t * delta[2]);
    }
  };
}
