import type {Object3D} from 'three'
type XYZ = [number,number,number]
export const offsets: Record<string,XYZ>
export const cameras: Record<'hero'|'open'|'engine'|'overhead',{eye:XYZ,target:XYZ}>
export function bindCar(root:Object3D):(progress:number)=>void
