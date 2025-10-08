import React, {forwardRef, Suspense, useEffect, useRef, useImperativeHandle } from 'react';
import {useGLTF } from '@react-three/drei';

const Boat = forwardRef((props, ref) => {
    
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;

  const boatModel = useGLTF('./models/boat/wooden_boat.glb');    

  return (
    <>
      <Suspense>
        <group
          ref={ref}
          position={position}
          rotation={rotation} 
          scale={scale}
        >
          <primitive              
            object={boatModel.scene} 
          />
        </group>
      </Suspense>
    </>
  )

});

export default Boat;
