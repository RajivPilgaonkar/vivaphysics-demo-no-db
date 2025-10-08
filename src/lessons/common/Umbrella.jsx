import React, {forwardRef, Suspense, useEffect} from 'react';
import {useGLTF, useAnimations } from '@react-three/drei';

const Umbrella = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;

  const umbrella = useGLTF('./models/umbrella/umbrella.glb');    

  const umbrellaHeightOffset = -1.5; // Adjust this based on the actual model  

  return (
    <>
      <Suspense>
        <>
          <group ref={ref} position={position} rotation={rotation} scale={scale}>          
            <primitive                
              object={umbrella.scene} 
              position={[0, umbrellaHeightOffset, 0]} 
            />
          </group>
        </>
      </Suspense>
    </>
  )

});

export default Umbrella;
