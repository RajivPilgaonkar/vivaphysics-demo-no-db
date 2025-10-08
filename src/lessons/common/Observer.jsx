import React, {forwardRef, Suspense, useEffect} from 'react';
import {useGLTF, useAnimations } from '@react-three/drei';

const Observer = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const visible = (props.visible !== undefined) ? props.visible : true;

  const oldman = useGLTF('./models/oldman/oldman.glb');    

  // Hook into the animations
  //const { actions, mixer } = useAnimations(oldman.animations, oldman.scene);

  //useEffect(() => {
  //  console.log('actions=======',actions);  
  //  if (actions) {
      // Play a specific animation by name (adjust based on the name in your GLTF)
  //    actions['Armature|mixamo.com|Layer0']?.play(); // Adjust the animation name to match your model
  //  }
  //}, [actions]);

  return (
    <>
      <Suspense>
        <primitive 
          ref={ref} 
          object={oldman.scene} 
          position={position}
          rotation={rotation} 
          scale={1}
          visible={visible}
        />
      </Suspense>
    </>
  )

});

export default Observer;
