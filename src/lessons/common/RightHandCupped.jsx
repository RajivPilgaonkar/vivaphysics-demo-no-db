import React, {forwardRef, Suspense, useEffect, useRef } from 'react';
import {useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const RightHandCupped = forwardRef((props, ref) => {
    
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [-90*Math.PI/180,0*Math.PI/180,90*Math.PI/180];
  const scale = (props.scale !== undefined) ? props.scale : 0.25;
  const handRotation = (props.handRotation !== undefined) ? props.handRotation : 0;
  const visible = (props.visible !== undefined) ? props.visible : true;

  const rightHand = useGLTF('./models/hand/rhand.gltf');    

  const handArr = [
      { finger: 'rIndex1', angle: -20, axis: 'z' },
      { finger: 'rIndex2', angle: -20, axis: 'z' },
      { finger: 'rIndex3', angle: -50, axis: 'z' },
      { finger: 'rMid1', angle: -20, axis: 'z' },
      { finger: 'rMid2', angle: -20, axis: 'z' },
      { finger: 'rMid3', angle: -50, axis: 'z' },
      { finger: 'rRing1', angle: -20, axis: 'z' },
      { finger: 'rRing2', angle: -20, axis: 'z' },
      { finger: 'rRing3', angle: -50, axis: 'z' },
      { finger: 'rPinky1', angle: -20, axis: 'z' },
      { finger: 'rPinky2', angle: -25, axis: 'z' },
      { finger: 'rPinky3', angle: -50, axis: 'z' },
      { finger: 'rThumb1', angle: -30, axis: 'y' },  // Thumb rotated to oppose fingers
      { finger: 'rThumb2', angle: -20, axis: 'z' },
      { finger: 'rThumb3', angle: 15, axis: 'y' },
  ];

  // Initialize
  useEffect(() => {
    handArr.forEach(({ finger, angle, axis }) => {
      const joint = rightHand.nodes[finger];
      if (joint) {
        joint.rotation[axis] = THREE.MathUtils.degToRad(angle);
      }
    });

  }, [rightHand, handArr]);
  
  return (
    <>
      <Suspense>
        <pointLight visible={visible} intensity={6} position={[position[0]-2, position[1]+1,position[2]+1]} />
        <pointLight visible={visible} intensity={6} position={[position[0]-2, position[1]+1,position[2]+1.5]} />
        <pointLight visible={visible} intensity={10} color={0xddffcc} position={[position[0]-2, position[1]-1,position[2]+2.4]} />
        <pointLight visible={visible} intensity={5} color={0xff0000} position={[position[0]-1.5, position[1]-1,position[2]]} />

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

export default RightHandCupped;
