"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, Mesh, Object3D, SphereGeometry, Vector3 } from "three";

const FLOW: Array<[string, string]> = [
  ["Input", "Prompt"],
  ["Prompt", "Model"],
  ["Model", "Harness"],
  ["Harness", "Tools"],
  ["Tools", "Model"],
];

function anchor(root: Object3D, name: string, target: Vector3): Vector3 {
  const node = root.getObjectByName(name);
  target.set(0, 0, 0);
  if (!node) return target;
  node.updateWorldMatrix(true, true);
  node.getWorldPosition(target);
  if (name === "Harness") target.y += 0.42;
  if (name === "Tools") target.z = Math.abs(target.z) + 0.15;
  if (name === "Model") target.y += 0.2;
  if (name === "Input") target.y += 0.18;
  return target;
}

export function InfoFlow({
  root,
  active,
  reducedMotion,
}: {
  root: Object3D;
  active: boolean;
  reducedMotion: boolean;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const beads = useRef<Mesh[]>([]);
  const geometry = useMemo(() => new SphereGeometry(0.06, 12, 12), []);
  const color = useMemo(() => new Color("#9ae600"), []);
  const start = useMemo(() => new Vector3(), []);
  const end = useMemo(() => new Vector3(), []);
  const point = useMemo(() => new Vector3(), []);

  useFrame(({ clock }) => {
    if (!active) return;
    const t = reducedMotion ? 0.55 : (clock.elapsedTime * 0.32) % 1;
    beads.current.forEach((bead, index) => {
      const pair = FLOW[index];
      if (!pair) return;
      anchor(root, pair[0], start);
      anchor(root, pair[1], end);
      const u = (t + index * 0.17) % 1;
      point.lerpVectors(start, end, u);
      point.y += Math.sin(u * Math.PI) * 0.22;
      bead.position.copy(point);
    });
    if (!reducedMotion) invalidate();
  });

  if (!active) return null;

  return (
    <group>
      {FLOW.map((pair, index) => (
        <mesh
          key={pair.join("-")}
          ref={(node) => {
            if (node) beads.current[index] = node;
          }}
          geometry={geometry}
        >
          <meshBasicMaterial color={color} />
        </mesh>
      ))}
    </group>
  );
}
