import React, {forwardRef, Suspense, useEffect, useRef, useImperativeHandle } from 'react';
import { useFrame  } from '@react-three/fiber'
import {useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';

const ObserverFlying = forwardRef((props, ref) => {
    
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const visible = (props.visible !== undefined) ? props.visible : true;

  const observerFlying = useGLTF('./models/exogray/flying.glb');    

  // Identify the left and right arm bones
  const angle = (props.animate) ? 40 : 70;
  observerFlying.nodes.mixamorigLeftArm.rotation.x = THREE.MathUtils.degToRad(angle);
  observerFlying.nodes.mixamorigRightArm.rotation.x = THREE.MathUtils.degToRad(angle);  

  // Hook into the animations
  const { actions, mixer } = useAnimations(observerFlying.animations, observerFlying.scene);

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
          object={observerFlying.scene} 
          position={position}
          rotation={rotation} 
          scale={scale}
          visible={visible}
        />
      </Suspense>
    </>
  )

});

export default ObserverFlying;
