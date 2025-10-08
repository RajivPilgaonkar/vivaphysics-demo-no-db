import React, {forwardRef, Suspense, useEffect, useMemo, useRef, useImperativeHandle } from 'react';
import { useFrame  } from '@react-three/fiber'
import {useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';

const Walking = forwardRef((props, ref) => {
    
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;

  const oldmanWalking = useGLTF('./models/oldman/oldmanWalking.glb');    

  // Identify the left and right arm bones
  const angle = (props.animate) ? 40 : 70;

  // Hook into the animations
  const { actions, mixer } = useAnimations(oldmanWalking.animations, oldmanWalking.scene);

  useEffect(() => {
    if (oldmanWalking && oldmanWalking.nodes) {
      oldmanWalking.nodes.mixamorigLeftArm.rotation.x = THREE.MathUtils.degToRad(angle);
      oldmanWalking.nodes.mixamorigRightArm.rotation.x = THREE.MathUtils.degToRad(angle);  
      oldmanWalking.nodes.mixamorigCigar_Geo.visible = false;
    }
  }, [angle, oldmanWalking]);  


  // Rotate the arms to point downwards (depending on your model's orientation)
  useFrame(() => {
      if (actions) {
        //Play a specific animation by name (adjust based on the name in your GLTF)
        if (props.animate) {
          actions['Armature|mixamo.com|Layer0']?.play(); // Adjust the animation name to match your model
        } else {
          actions['Armature|mixamo.com|Layer0']?.stop(); // Adjust the animation name to match your model
        }
      }
  });  

  // Expose animation control to parent using `useImperativeHandle`

  return (
    <>
      <Suspense fallback={null}>
        <primitive 
          ref={ref} 
          object={oldmanWalking.scene} 
          position={position}
          rotation={rotation} 
          scale={scale}
        />
      </Suspense>
    </>
  )

});

export default Walking;
