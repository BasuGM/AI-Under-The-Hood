import {bindCar,offsets} from './car-rig.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const file=readFileSync(new URL('Car.glb',import.meta.url))
assert.equal(file.toString('ascii',0,4),'glTF')
assert.equal(file.readUInt32LE(8),file.length)
const gltf=JSON.parse(file.toString('utf8',20,20+file.readUInt32LE(12)))
const nodes=gltf.nodes.map(n=>({...n,userData:{},position:{x:0,y:0,z:0,clone(){return {...this}},set(x,y,z){Object.assign(this,{x,y,z})}}}))
const pose=bindCar({getObjectByName:name=>nodes.find(n=>n.name===name)})
for(const t of [0,.5,1,1,2,-1,0]){
 pose(t)
 for(const [name,d] of Object.entries(offsets)){
  const n=nodes.find(n=>n.name===name)
  assert.ok(n.children.length)
  const {x,y,z}=n.position
  assert.deepEqual([x,y,z],d.map(v=>0+v*Math.min(1,Math.max(0,t))))
 }
}
console.log(Object.keys(offsets).length,'groups OK',gltf.meshes.flatMap(m=>m.primitives).reduce((a,p)=>a+gltf.accessors[p.indices].count/3,0),'mesh triangles')
