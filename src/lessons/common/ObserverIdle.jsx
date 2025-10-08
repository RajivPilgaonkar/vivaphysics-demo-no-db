import React, {forwardRef, Suspense, useEffect, useRef, useImperativeHandle } from 'react';
import { useFrame  } from '@react-three/fiber'
import {useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';

const ObserverIdle = forwardRef((props, ref) => {
    
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;

  const observerIdle = useGLTF('./models/exogray/idle.glb');    

  // Identify the left and right arm bones
  const angle = (props.animate) ? 40 : 70;
  observerIdle.nodes.mixamorigLeftArm.rotation.x = THREE.MathUtils.degToRad(angle);
  observerIdle.nodes.mixamorigRightArm.rotation.x = THREE.MathUtils.degToRad(angle);  

  // Hook into the animations
  const { actions, mixer } = useAnimations(observerIdle.animations, observerIdle.scene);

  //useEffect(() => {
  //  console.log('actions=======',actions);  
  //  if (actions) {
      // Play a specific animation by name (adjust based on the name in your GLTF)
  //    actions['Armature|mixamo.com|Layer0']?.play(); // Adjust the animation name to match your model
  //  }
  //}, [actions]);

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

  return (
    <>
      <Suspense>
        <primitive 
          ref={ref} 
          object={observerIdle.scene} 
          position={position}
          rotation={rotation} 
          scale={scale}
        />
      </Suspense>
    </>
  )

});

export default ObserverIdle;
