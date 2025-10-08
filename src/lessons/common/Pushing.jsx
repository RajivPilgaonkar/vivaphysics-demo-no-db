import React, {forwardRef, Suspense, useEffect, useRef, useImperativeHandle } from 'react';
import { useFrame  } from '@react-three/fiber'
import {useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';

const Pushing = forwardRef((props, ref) => {
    
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const timeScale = (props.timeScale !== undefined) ? props.timeScale : 1;
  const visible = (props.visible !== undefined) ? props.visible : true;

  const oldmanPushing = useGLTF('./models/oldman/oldmanPushing.glb');    

  // Identify the left and right arm bones
  const angle = (props.animate) ? 40 : 70;
  oldmanPushing.nodes.mixamorigLeftArm.rotation.x = THREE.MathUtils.degToRad(angle);
  oldmanPushing.nodes.mixamorigRightArm.rotation.x = THREE.MathUtils.degToRad(angle);  
  oldmanPushing.nodes.mixamorigCigar_Geo.visible = false;

  // Hook into the animations
  const { actions, mixer } = useAnimations(oldmanPushing.animations, oldmanPushing.scene);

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
          const action = actions['Armature|mixamo.com|Layer0']?.play(); // Adjust the animation name to match your model
          if (action) {
            action.timeScale = timeScale; // Increase speed (default is 1)
          }          
        } else {
          actions['Armature|mixamo.com|Layer0']?.stop(); // Adjust the animation name to match your model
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
          object={oldmanPushing.scene} 
          position={position}
          rotation={rotation} 
          scale={scale}
          visible={visible}
        />
      </Suspense>
    </>
  )

});

export default Pushing;
