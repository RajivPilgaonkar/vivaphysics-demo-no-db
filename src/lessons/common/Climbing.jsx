import React, {forwardRef, Suspense, useEffect, useRef, useImperativeHandle } from 'react';
import { useFrame  } from '@react-three/fiber'
import {useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';

const Climbing = forwardRef((props, ref) => {
    
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;

  const oldmanClimbing = useGLTF('./models/oldman/oldmanClimbing.glb');    

  // Identify the left and right arm bones
  const angle = (props.animate) ? 40 : 80;
  oldmanClimbing.nodes.mixamorigCigar_Geo.visible = false;

  // Hook into the animations
  const { actions, mixer } = useAnimations(oldmanClimbing.animations, oldmanClimbing.scene);

  let animate = (props.animate !== undefined) ? props.animate : false;

  useEffect (() => {
    animate = (props.animate !== undefined) ? props.animate : false;
  }, [props.animate])

  // Rotate the arms to point downwards (depending on your model's orientation)
  useFrame(() => {
      if (actions) {
        //Play a specific animation by name (adjust based on the name in your GLTF)
        if (animate) {
          actions['Armature|mixamo.com|Layer0']?.play(); // Adjust the animation name to match your model
        } else {
          actions['Armature|mixamo.com|Layer0']?.stop(); // Adjust the animation name to match your model
          oldmanClimbing.nodes.mixamorigLeftArm.rotation.x = THREE.MathUtils.degToRad(-110);
          oldmanClimbing.nodes.mixamorigRightArm.rotation.x = THREE.MathUtils.degToRad(-110);  
        }
      }
  });  

  return (
    <>
      <Suspense>
        <primitive 
          ref={ref} 
          object={oldmanClimbing.scene} 
          position={position}
          rotation={rotation} 
          scale={scale}
        />
      </Suspense>
    </>
  )

});

export default Climbing;
