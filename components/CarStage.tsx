"use client";

import { OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Box3,
  Object3D,
  PerspectiveCamera,
  Sphere,
  Vector3,
} from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { InfoFlow } from "@/components/car/InfoFlow";
import { StudioEnv } from "@/components/car/StudioEnv";
import {
  addCarDetails,
  setFarSensorVisible,
  setGroupHighlight,
  upgradeCarMaterials,
} from "@/components/car/upgradeCar";
import { withBasePath } from "@/lib/base-path";
import { cameraIntent, intentForSelection } from "@/lib/camera-intent";
import { easeInOutCubic, fitDistance, offsetEye, type Vec3 } from "@/lib/camera-fit";
import { bindStaggeredCar } from "@/lib/car-pose";

type StageProps = {
  src: string;
  previewSrc: string;
  progress: number;
  selected: string | null;
  opened: boolean;
  flowActive: boolean;
  resetToken: number;
  reducedMotion: boolean;
  onPick?: (part: string) => void;
  onReady?: () => void;
};

function measureSphere(root: Object3D, pose: (value: number) => void, samples: number[]): Sphere {
  const box = new Box3();
  const sphere = new Sphere();
  for (const sample of samples) {
    pose(sample);
    root.updateWorldMatrix(true, true);
    box.expandByObject(root);
  }
  box.getBoundingSphere(sphere);
  return sphere;
}

function CarModel({
  src,
  progress,
  selected,
  opened,
  flowActive,
  resetToken,
  reducedMotion,
  onPick,
  onReady,
}: Omit<StageProps, "previewSrc">) {
  const { scene } = useGLTF(src);
  const radiusRef = useRef({ rest: 2.6, open: 3.4 });
  const motion = useRef({
    active: false,
    start: 0,
    duration: 560,
    fromEye: new Vector3(),
    toEye: new Vector3(),
    fromTarget: new Vector3(),
    toTarget: new Vector3(),
  });
  const controls = useRef<OrbitControlsImpl | null>(null);
  const dragging = useRef(false);
  const { camera, size, invalidate } = useThree();
  const extras = useMemo(() => {
    const copy = scene.clone(true);
    const materials = upgradeCarMaterials(copy);
    const details = addCarDetails(copy);
    const pose = bindStaggeredCar(copy);
    pose(0);
    const rest = measureSphere(copy, pose, [0]);
    const open = measureSphere(copy, pose, [0, 0.5, 1]);
    pose(0);
    return { copy, pose, materials, details, rest, open };
  }, [scene]);

  useLayoutEffect(() => {
    radiusRef.current = { rest: extras.rest.radius, open: extras.open.radius };
    extras.pose(progress);
    setGroupHighlight(extras.copy, selected);
    setFarSensorVisible(extras.copy, progress < 0.45);
    invalidate();
    onReady?.();
  }, [extras, progress, selected, invalidate, onReady]);

  useEffect(() => {
    return () => {
      extras.materials.forEach((material) => material.dispose());
      extras.details.forEach((material) => material.dispose());
    };
  }, [extras]);

  const flyTo = (intentName: ReturnType<typeof intentForSelection>, immediate: boolean) => {
    const intent = cameraIntent(intentName);
    const perspective = camera as PerspectiveCamera;
    const aspect = size.width / Math.max(size.height, 1);
    const radius = opened || progress > 0.05 ? radiusRef.current.open : radiusRef.current.rest;
    const distance = fitDistance(radius, perspective.fov, aspect, opened ? 1.12 : 1.08);
    const eye = offsetEye(intent.target, intent.direction, distance);
    const target = intent.target;
    const controlsTarget = controls.current?.target ?? new Vector3(...intent.target);

    if (immediate || reducedMotion) {
      camera.position.set(...eye);
      controlsTarget.set(...target);
      controls.current?.update();
      motion.current.active = false;
      invalidate();
      return;
    }

    motion.current = {
      active: true,
      start: performance.now(),
      duration: opened ? 620 : 520,
      fromEye: camera.position.clone(),
      toEye: new Vector3(...eye),
      fromTarget: controlsTarget.clone(),
      toTarget: new Vector3(...target),
    };
    invalidate();
  };

  useEffect(() => {
    flyTo(intentForSelection(selected, opened), false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, opened, resetToken, size.width, size.height]);

  useFrame(() => {
    extras.pose(progress);
    if (!motion.current.active || dragging.current) return;
    const t = Math.min(1, (performance.now() - motion.current.start) / motion.current.duration);
    const eased = easeInOutCubic(t);
    camera.position.lerpVectors(motion.current.fromEye, motion.current.toEye, eased);
    const nextTarget = motion.current.fromTarget.clone().lerp(motion.current.toTarget, eased);
    controls.current?.target.copy(nextTarget);
    controls.current?.update();
    if (t < 1) invalidate();
    else motion.current.active = false;
  });

  return (
    <>
      <primitive
        object={extras.copy}
        dispose={null}
        onClick={(event: { delta: number; stopPropagation: () => void; object: Object3D }) => {
          if (event.delta > 4) return;
          event.stopPropagation();
          let node: Object3D | null = event.object;
          while (node && !node.userData.part) node = node.parent;
          if (node?.userData.part) onPick?.(String(node.userData.part));
        }}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} scale={[1.55, 1.05, 1]}>
        <circleGeometry args={[1.35, 40]} />
        <meshBasicMaterial color="#003824" transparent opacity={0.22} />
      </mesh>
      <InfoFlow root={extras.copy} active={flowActive && progress > 0.35} reducedMotion={reducedMotion} />
      <OrbitControls
        ref={controls}
        makeDefault
        enablePan={false}
        minDistance={4.2}
        maxDistance={18}
        maxPolarAngle={Math.PI * 0.49}
        touches={{ ONE: undefined as unknown as 0, TWO: 2 }}
        onStart={() => {
          dragging.current = true;
          motion.current.active = false;
        }}
        onEnd={() => {
          dragging.current = false;
        }}
        onChange={() => invalidate()}
      />
    </>
  );
}

function Lights() {
  return (
    <>
      <hemisphereLight intensity={1.15} color="#f4fffb" groundColor="#b7ecda" />
      <directionalLight position={[4.5, 7.2, 3.6]} intensity={2.15} />
      <directionalLight position={[-5, 3.2, -2]} intensity={0.55} color="#d7efe8" />
    </>
  );
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function CarStage(props: StageProps) {
  const host = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const [failed, setFailed] = useState(false);
  const markReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    setMounted(true);
    setWebgl(detectWebGL());
  }, []);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "80px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const showFallback = mounted && (!webgl || failed);

  return (
    <div className="stage-shell" ref={host}>
      {/* Native image avoids layout shift and keeps a reserved stage while WebGL loads. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={`stage-preview${ready && !showFallback ? " is-hidden" : ""}`}
        src={props.previewSrc}
        alt=""
        width={720}
        height={420}
      />
      {mounted && webgl && !failed ? (
        <div className="stage-canvas">
          <Canvas
            frameloop={visible ? "demand" : "never"}
            dpr={[1, 1.5]}
            camera={{ position: [5, 3.6, 8] as Vec3, fov: 35, near: 0.1, far: 60 }}
            gl={{ antialias: true, alpha: true, powerPreference: "low-power", stencil: false }}
            onCreated={({ gl }) => {
              gl.setClearColor(0x000000, 0);
            }}
            onError={() => setFailed(true)}
          >
            <Lights />
            <StudioEnv />
            <Suspense fallback={null}>
              <CarModel
                src={props.src}
                progress={props.progress}
                selected={props.selected}
                opened={props.opened}
                flowActive={props.flowActive}
                resetToken={props.resetToken}
                reducedMotion={props.reducedMotion}
                onPick={props.onPick}
                onReady={markReady}
              />
            </Suspense>
          </Canvas>
        </div>
      ) : null}
      {showFallback ? (
        <div className="stage-fallback">
          <p>The 3D view is unavailable. Use the labelled controls to explore each part.</p>
        </div>
      ) : null}
      {!ready && !showFallback ? <p className="stage-status">Loading the car</p> : null}
    </div>
  );
}

useGLTF.preload(withBasePath("/models/Car.glb"));
