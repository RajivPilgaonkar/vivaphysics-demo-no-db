import React, {forwardRef, Suspense, useEffect, useRef, useImperativeHandle } from 'react';
import { useFrame  } from '@react-three/fiber'
import {useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';

const Excited = forwardRef((props, ref) => {
    
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;

  const oldmanExcited = useGLTF('./models/oldman/oldmanExcited.glb');    

  // Identify the left and right arm bones
  const angle = (props.animate) ? 40 : 80;
  oldmanExcited.nodes.mixamorigLeftArm.rotation.x = THREE.MathUtils.degToRad(angle);
  oldmanExcited.nodes.mixamorigRightArm.rotation.x = THREE.MathUtils.degToRad(angle);  
  oldmanExcited.nodes.mixamorigCigar_Geo.visible = false;

  // Hook into the animations
  const { actions, mixer } = useAnimations(oldmanExcited.animations, oldmanExcited.scene);

  //useEffect(() => {
  //  console.log('actions=======',actions);  
  //  if (actions) {
      // Play a specific animation by name (adjust based on the name in your GLTF)
  //    actions['Armature|mixamo.com|Layer0']?.play(); // Adjust the animation name to match your model
  //  }
  //}, [actions]);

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
          oldmanExcited.nodes.mixamorigLeftArm.rotation.x = THREE.MathUtils.degToRad(angle);
          oldmanExcited.nodes.mixamorigRightArm.rotation.x = THREE.MathUtils.degToRad(angle);  
          oldmanExcited.nodes.mixamorigLeftArm.rotation.z = THREE.MathUtils.degToRad(30);
          oldmanExcited.nodes.mixamorigRightArm.rotation.z = THREE.MathUtils.degToRad(-30);  
          oldmanExcited.nodes.mixamorigLeftArm.rotation.y = THREE.MathUtils.degToRad(10);
          oldmanExcited.nodes.mixamorigRightArm.rotation.y = THREE.MathUtils.degToRad(-10);  
        }
      }
  });  

  // Expose animation control to parent using `useImperativeHandle`
/*  
  useImperativeHandle(ref, () => ({
    playAnimation: (animationName) => {
      if (actions && actions[animationName]) {
        actions[animationName].reset().fadeIn(0.5).play();
      }
    },
    stopAnimation: (animationName) => {
      if (actions && actions[animationName]) {
        actions[animationName].fadeOut(0.5);
      }
    }
  }));
*/

  return (
    <>
      <Suspense>
        <primitive 
          ref={ref} 
          object={oldmanExcited.scene} 
          position={position}
          rotation={rotation} 
          scale={scale}
        />
      </Suspense>
    </>
  )

});

export default Excited;
