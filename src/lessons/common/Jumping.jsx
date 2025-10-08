import React, {forwardRef, Suspense, useEffect, useMemo, useRef, useImperativeHandle } from 'react';
import { useFrame  } from '@react-three/fiber'
import {useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';

const Jumping = forwardRef((props, ref) => {
    
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;

  const oldmanJumping = useGLTF('./models/oldman/oldmanJump.glb');    

  // Identify the left and right arm bones
  const angle = (props.animate) ? 40 : 70;

  // Hook into the animations
  const { actions, mixer } = useAnimations(oldmanJumping.animations, oldmanJumping.scene);

  useEffect(() => {
    if (oldmanJumping && oldmanJumping.nodes) {
      oldmanJumping.nodes.mixamorigLeftArm.rotation.x = THREE.MathUtils.degToRad(angle);
      oldmanJumping.nodes.mixamorigRightArm.rotation.x = THREE.MathUtils.degToRad(angle);  
      oldmanJumping.nodes.mixamorigCigar_Geo.visible = false;
    }
  }, [angle, oldmanJumping]);  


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
          object={oldmanJumping.scene} 
          position={position}
          rotation={rotation} 
          scale={scale}
        />
      </Suspense>
    </>
  )

});

export default Jumping;
