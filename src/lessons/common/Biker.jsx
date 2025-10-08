import React, {forwardRef, Suspense, useEffect, useRef, useImperativeHandle } from 'react';
import {useGLTF } from '@react-three/drei';

const Biker = forwardRef((props, ref) => {
    
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const visible = (props.visible !== undefined) ? props.visible : 1;

  const biker = useGLTF('./models/biker/biker.glb');    

  return (
    <>
      <Suspense>
        <primitive 
          ref={ref} 
          object={biker.scene} 
          position={position}
          rotation={rotation} 
          scale={scale}
          visible={visible}
        />
      </Suspense>
    </>
  )

});

export default Biker;
