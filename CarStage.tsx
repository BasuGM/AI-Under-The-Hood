'use client'
import { Suspense, useLayoutEffect, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import { bindCar,cameras } from './car-rig.mjs'

type Props={src:string,progress:number,onPick?:(part:string)=>void}
function Car({src,progress,onPick}:Props){
  const {scene}=useGLTF(src)
  const [root,pose]=useMemo(()=>{
    const copy=scene.clone(true)
    return [copy,bindCar(copy)] as const
  },[scene])
  useLayoutEffect(()=>pose(progress),[pose,progress])
  return <primitive object={root} dispose={null} onClick={(event:import('@react-three/fiber').ThreeEvent<MouseEvent>)=>{
    if(event.delta>4)return
    event.stopPropagation()
    let node:import('three').Object3D|null=event.object
    while(node && !node.userData.part) node=node.parent
    if(node)onPick?.(node.userData.part)
  }}/>
}
export default function CarStage(props:Props){
  return <Canvas frameloop="demand" dpr={[1,1.5]} camera={{position:cameras.open.eye,fov:35}}>
    <hemisphereLight intensity={1.9} groundColor="#b7ecda"/>
    <directionalLight position={[4,7,4]} intensity={2}/>
    <Suspense fallback={null}><Car {...props}/></Suspense>
    <OrbitControls makeDefault enablePan={false} minDistance={5} maxDistance={16}
      target={[0,1.25,0]} maxPolarAngle={Math.PI*.49}/>
  </Canvas>
}
