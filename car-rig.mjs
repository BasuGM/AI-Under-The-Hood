// Coordinates in Three.js, +X forward, +Y up, +Z near side. Offsets are absolute from rest.
export const offsets = {
 Body:[0,1.22,0], Context:[0,1.82,0], Harness:[0,0,0],
 Model:[.78,.48,0], Input:[-.76,.48,0], Prompt:[0,.53,.48], Tools:[0,.18,1.05],
 FrontNear:[.24,0,.84], FrontFar:[.24,0,-.84],
 RearNear:[-.24,0,.84], RearFar:[-.24,0,-.84]
}
export const cameras = {
 hero:{eye:[5,3.6,8],target:[0,.74,0]},
 open:{eye:[4,4,9],target:[0,1.57,0]},
 engine:{eye:[4,2.2,4],target:[2.1,1.1,0]},
 overhead:{eye:[.01,9,.2],target:[0,1.45,0]}
}
export function bindCar(root) {
 const parts=Object.entries(offsets).map(([key,d])=>{
   const node=root.getObjectByName(key)
   if(!node) throw Error('Missing Car.glb group '+key)
   node.userData.part=key
   return {node,d,base:node.position.clone()}
 })
 return value=>{
   const t=Number.isFinite(value)?Math.min(1,Math.max(0,value)):0
   for(const {node,d,base} of parts){
     node.position.set(base.x+t*d[0],base.y+t*d[1],base.z+t*d[2])
   }
 }
}
