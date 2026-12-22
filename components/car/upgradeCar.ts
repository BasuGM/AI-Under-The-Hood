import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
} from "three";

const PEARL = new Color("#edf5f2");
const SPRUCE = new Color("#008254");
const FOREST = new Color("#00482f");
const RUBBER = new Color("#242b31");
const ALLOY = new Color("#a6bbbf");
const TINT = new Color("#1d454b");
const LIME = new Color("#a8ea4c");
const TAIL = new Color("#ee4738");

function physicalFrom(material: MeshStandardMaterial): MeshPhysicalMaterial {
  const next = new MeshPhysicalMaterial();
  next.name = material.name;
  next.color.copy(material.color);
  next.map = material.map;
  next.roughness = material.roughness;
  next.metalness = material.metalness;
  next.envMapIntensity = 1;
  return next;
}

function tune(material: MeshPhysicalMaterial): void {
  const name = material.name;
  if (name === "Pearl") {
    material.color.copy(PEARL);
    material.metalness = 0.22;
    material.roughness = 0.28;
    material.clearcoat = 1;
    material.clearcoatRoughness = 0.12;
    material.envMapIntensity = 1.15;
  } else if (name === "Spruce") {
    material.color.copy(SPRUCE);
    material.metalness = 0.18;
    material.roughness = 0.34;
    material.clearcoat = 0.45;
    material.clearcoatRoughness = 0.28;
  } else if (name === "Forest") {
    material.color.copy(FOREST);
    material.metalness = 0.12;
    material.roughness = 0.46;
  } else if (name === "Rubber") {
    material.color.copy(RUBBER);
    material.metalness = 0.04;
    material.roughness = 0.86;
  } else if (name === "Alloy") {
    material.color.copy(ALLOY);
    material.metalness = 0.78;
    material.roughness = 0.24;
  } else if (name === "Tint") {
    material.color.copy(TINT);
    material.metalness = 0.08;
    material.roughness = 0.08;
    material.transmission = 0.42;
    material.thickness = 0.35;
    material.transparent = true;
    material.opacity = 0.92;
    material.envMapIntensity = 1.3;
  } else if (name === "Signal") {
    material.color.copy(LIME);
    material.emissive.copy(LIME);
    material.emissiveIntensity = 0.18;
    material.roughness = 0.32;
  } else if (name === "Tail") {
    material.color.copy(TAIL);
    material.emissive.copy(TAIL);
    material.emissiveIntensity = 0.22;
    material.roughness = 0.3;
  }
}

export function upgradeCarMaterials(root: Object3D): MeshPhysicalMaterial[] {
  const copies: MeshPhysicalMaterial[] = [];
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    const source = mesh.material;
    const materials = Array.isArray(source) ? source : [source];
    const upgraded = materials.map((material) => {
      const standard = material as MeshStandardMaterial;
      const next = physicalFrom(standard);
      tune(next);
      copies.push(next);
      return next;
    });
    mesh.material = Array.isArray(source) ? upgraded : upgraded[0];
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.userData.baseColor = upgraded[0]?.color.clone();
    mesh.userData.baseEmissive = upgraded[0]?.emissive.clone();
    mesh.userData.baseEmissiveIntensity = upgraded[0]?.emissiveIntensity ?? 0;
  });
  return copies;
}

function detailMaterial(color: Color, extras?: Partial<MeshPhysicalMaterial>): MeshPhysicalMaterial {
  const material = new MeshPhysicalMaterial({
    color,
    roughness: 0.4,
    metalness: 0.12,
    ...extras,
  });
  return material;
}

export function addCarDetails(root: Object3D): MeshPhysicalMaterial[] {
  const extras: MeshPhysicalMaterial[] = [];
  const harness = root.getObjectByName("Harness");
  const body = root.getObjectByName("Body");
  const context = root.getObjectByName("Context");
  if (!harness || !body || !context) return extras;

  const cabin = new Group();
  cabin.name = "CabinDetails";

  const seatMat = detailMaterial(FOREST, { roughness: 0.62 });
  const dashMat = detailMaterial(new Color("#1b2422"), { roughness: 0.5 });
  const wheelMat = detailMaterial(RUBBER, { roughness: 0.7 });
  extras.push(seatMat, dashMat, wheelMat);

  const seatGeo = new BoxGeometry(0.42, 0.38, 0.4);
  const leftSeat = new Mesh(seatGeo, seatMat);
  leftSeat.position.set(-0.18, 0.72, 0.28);
  const rightSeat = new Mesh(seatGeo, seatMat);
  rightSeat.position.set(-0.18, 0.72, -0.28);
  const dash = new Mesh(new BoxGeometry(0.28, 0.16, 1.05), dashMat);
  dash.position.set(0.62, 0.78, 0);
  const steer = new Mesh(new CylinderGeometry(0.13, 0.13, 0.03, 20), wheelMat);
  steer.rotation.z = Math.PI / 2.4;
  steer.position.set(0.42, 0.86, 0.28);
  cabin.add(leftSeat, rightSeat, dash, steer);
  harness.add(cabin);

  const lampMat = detailMaterial(LIME, {
    emissive: LIME,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  extras.push(lampMat);
  const lampGeo = new SphereGeometry(0.035, 12, 12);
  for (const z of [0.5, -0.5]) {
    const lamp = new Mesh(lampGeo, lampMat);
    lamp.position.set(2.2, 0.7, z);
    body.add(lamp);
  }

  return extras;
}

export function setGroupHighlight(root: Object3D, selected: string | null): void {
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    const material = mesh.material as MeshPhysicalMaterial;
    if (!material?.color || !mesh.userData.baseColor) return;
    material.color.copy(mesh.userData.baseColor as Color);
    if (mesh.userData.baseEmissive) {
      material.emissive.copy(mesh.userData.baseEmissive as Color);
      material.emissiveIntensity = mesh.userData.baseEmissiveIntensity ?? 0;
    }
  });

  if (!selected) return;

  const names =
    selected === "Wheels" || selected.startsWith("Front") || selected.startsWith("Rear")
      ? ["FrontNear", "FrontFar", "RearNear", "RearFar", "Harness"]
      : selected === "Harness"
        ? ["Harness"]
        : [selected];

  for (const name of names) {
    const group = root.getObjectByName(name);
    group?.traverse((node) => {
      const mesh = node as Mesh;
      if (!mesh.isMesh) return;
      const material = mesh.material as MeshPhysicalMaterial;
      if (!material?.emissive) return;
      material.emissive.set("#9ae600");
      material.emissiveIntensity = name === "Harness" ? 0.28 : 0.42;
    });
  }
}

export function setFarSensorVisible(root: Object3D, visible: boolean): void {
  const tools = root.getObjectByName("Tools");
  if (!tools) return;
  tools.children.forEach((child) => {
    if (child.position.z < 0) child.visible = visible;
  });
}
