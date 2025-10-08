import React, {forwardRef, Suspense, useEffect, useRef } from 'react';
import {useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const RightHandBallRelease = forwardRef((props, ref) => {
    
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 0.25;
  const handRotation = (props.handRotation !== undefined) ? props.handRotation : -90;
  const visible = (props.visible !== undefined) ? props.visible : true;

  const rightHand = useGLTF('./models/hand/rhandrelease.gltf');    

  const handArr = [
    { finger: 'rIndex1', angle: -15, axis: 'z' }, // Slight curl
    { finger: 'rIndex2', angle: -20, axis: 'z' },
    { finger: 'rIndex3', angle: -10, axis: 'z' },
    { finger: 'rMid1', angle: -10, axis: 'z' },
    { finger: 'rMid2', angle: -15, axis: 'z' },
    { finger: 'rMid3', angle: -5, axis: 'z' },
    { finger: 'rRing1', angle: -10, axis: 'z' },
    { finger: 'rRing2', angle: -15, axis: 'z' },
    { finger: 'rRing3', angle: -5, axis: 'z' },
    { finger: 'rPinky1', angle: -20, axis: 'z' },
    { finger: 'rPinky2', angle: -25, axis: 'z' },
    { finger: 'rPinky3', angle: -10, axis: 'z' },
    { finger: 'rThumb1', angle: -20, axis: 'y' }, // Move thumb outward
    { finger: 'rThumb2', angle: 15, axis: 'x' },  // Open thumb
    { finger: 'rThumb3', angle: 20, axis: 'z' },  // Slight twist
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
        <pointLight visible={visible} intensity={6} position={[(position[0]-1)*scale, (position[1]+10)*scale,(position[2])*scale]} />
        <pointLight visible={visible} intensity={6} position={[(position[0])*scale, (position[1]+8)*scale,(position[2]+1.5)*scale]} />
        <pointLight visible={visible} intensity={10} color={0xddffcc} position={[(position[0]-1)*scale, (position[1]+8)*scale,(position[2]+3.5)*scale]} />
        <pointLight visible={visible} intensity={5} color={0xff0000} position={[(position[0]-1.5)*scale, (position[1]+6)*scale,(position[2])*scale]} />

        <group ref={ref} visible={visible} position={position}>
          <primitive              
            object={rightHand.scene}             
            rotation={rotation} 
            scale={scale}
          />
        </group>

      </Suspense>
    </>
  )

});

export default RightHandBallRelease;
