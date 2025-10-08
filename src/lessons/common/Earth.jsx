import React, {forwardRef, Suspense, useEffect, useRef, useImperativeHandle } from 'react';
import {useGLTF } from '@react-three/drei';

const Earth = forwardRef((props, ref) => {
    
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;

  const earth = useGLTF('./models/earth/earth.glb');    

  return (
    <>
      <Suspense>
        <primitive 
          ref={ref} 
          object={earth.scene} 
          position={position}
          rotation={rotation} 
          scale={scale}
        />
      </Suspense>
    </>
  )

});

export default Earth;
