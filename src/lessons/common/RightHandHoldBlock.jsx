import React, {forwardRef, Suspense, useEffect, useRef } from 'react';
import {useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const RightHandHoldBlock = forwardRef((props, ref) => {
    
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 0.25;
  const handRotation = (props.handRotation !== undefined) ? props.handRotation : -90;
  const visible = (props.visible !== undefined) ? props.visible : true;

  const rightHand = useGLTF('./models/hand/rhand.gltf');    
  
  const handArr = [
    {finger: 'rIndex1', angle: 0, axis: 'z'},
    {finger: 'rIndex2', angle: -10, axis: 'z'},
    {finger: 'rIndex3', angle: -30, axis: 'z'},
    {finger: 'rMid1', angle: 0, axis: 'z'},
    {finger: 'rMid2', angle: -10, axis: 'z'},
    {finger: 'rMid3', angle: -30, axis: 'z'},
    {finger: 'rRing1', angle: 0, axis: 'z'},
    {finger: 'rRing2', angle: -10, axis: 'z'},
    {finger: 'rRing3', angle: -30, axis: 'z'},
    {finger: 'rPinky1', angle: 0, axis: 'z'},
    {finger: 'rPinky2', angle: -10, axis: 'z'},
    {finger: 'rPinky3', angle: -30, axis: 'z'},
    {finger: 'rThumb2', angle: -100, axis: 'y'},
    {finger: 'rThumb2', angle: 0, axis: 'z'},
    {finger: 'rThumb2', angle: 80, axis: 'x'},
    {finger: 'rThumb3', angle: 0, axis: 'z'},
  ]

  for (const rec of handArr) {
    rightHand.nodes[rec.finger].rotation[rec.axis] = THREE.MathUtils.degToRad(rec.angle); 
  }

    // Initialize
  useEffect (() => {
    rightHand.nodes['rForearmTwist'].rotation.y = THREE.MathUtils.degToRad(handRotation);
  },[handRotation])
  
  return (
    <>
      <Suspense>
        <pointLight visible={visible} intensity={6} position={[position[0]-1, position[1]+10,position[2]]} />
        <pointLight visible={visible} intensity={6} position={[position[0]-1, position[1]+8,position[2]+1.5]} />
        <pointLight visible={visible} intensity={10} color={0xddffcc} position={[position[0]-1, position[1]+8,position[2]+3.5]} />
        <pointLight visible={visible} intensity={5} color={0xff0000} position={[position[0]-1.5, position[1]+6,position[2]]} />

        <group ref={ref} visible={visible}>
          <primitive              
            object={rightHand.scene} 
            position={position}
            rotation={rotation} 
            scale={scale}
          />
        </group>

      </Suspense>
    </>
  )

});

export default RightHandHoldBlock;
