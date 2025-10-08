import React, {forwardRef, Suspense, useEffect} from 'react';
import {useGLTF, useAnimations } from '@react-three/drei';

const House = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const visible = (props.visible !== undefined) ? props.visible : true;

  const house = useGLTF('./models/house/house.gltf');    

  return (
    <>
      <Suspense>
        <>
          <group ref={ref} position={position} rotation={rotation} scale={scale} visible={visible}>          
            <primitive                
              object={house.scene} 
              position={[0, 0, 0]} 
            />
          </group>
        </>
      </Suspense>
    </>
  )

});

export default House;
