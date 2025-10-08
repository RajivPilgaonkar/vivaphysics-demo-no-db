import React, {forwardRef, Suspense, useEffect, useRef, useImperativeHandle } from 'react';
import { useFrame  } from '@react-three/fiber'
import {useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';

const WalkingUmbrella = forwardRef((props, ref) => {
    
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];

  const oldmanWalking = useGLTF('./models/oldman/oldmanWalkingUmbrella.glb');    

  // Identify the left and right arm bones
  const angle = (props.animate) ? 40 : 70;
  oldmanWalking.nodes.mixamorigCigar_Geo.visible = false;
  oldmanWalking.nodes.mixamorigLeftArm.rotation.x = THREE.MathUtils.degToRad(angle);
  oldmanWalking.nodes.mixamorigRightArm.rotation.x = THREE.MathUtils.degToRad(angle);  
  oldmanWalking.nodes.mixamorigLeftArm.rotation.x = THREE.MathUtils.degToRad(angle);  

  //oldmanWalking.nodes.mixamorigRightArm.rotation.z = THREE.MathUtils.degToRad(-60);  
  oldmanWalking.nodes.mixamorigLeftArm.rotation.z = THREE.MathUtils.degToRad(60);  
  //oldmanWalking.nodes.mixamorigRightForeArm.rotation.z = THREE.MathUtils.degToRad(-50); // Bend the elbow
  oldmanWalking.nodes.mixamorigLeftForeArm.rotation.z = THREE.MathUtils.degToRad(50); // Bend the elbow
  oldmanWalking.nodes.mixamorigLeftForeArm.rotation.x = THREE.MathUtils.degToRad(25); // Bend the elbow
  //oldmanWalking.nodes.mixamorigRightHand.rotation.x = THREE.MathUtils.degToRad(60);
  oldmanWalking.nodes.mixamorigLeftHand.rotation.x = THREE.MathUtils.degToRad(60);

  // Hook into the animations
  const { actions, mixer } = useAnimations(oldmanWalking.animations, oldmanWalking.scene);

  // Rotate the arms to point downwards (depending on your model's orientation)
  useFrame(() => {
      if (actions) {
        //Play a specific animation by name (adjust based on the name in your GLTF)
        if (props.animate) {
          actions['Armature|mixamo.com|Layer0.001']?.play(); // Adjust the animation name to match your model
        } else {
          actions['Armature|mixamo.com|Layer0.001']?.stop(); // Adjust the animation name to match your model
        }
      }
  });  

  return (
    <>
      <Suspense>
        <primitive 
          ref={ref} 
          object={oldmanWalking.scene} 
          position={position}
          rotation={rotation} 
          scale={1}
        />
      </Suspense>
    </>
  )

});

export default WalkingUmbrella;
