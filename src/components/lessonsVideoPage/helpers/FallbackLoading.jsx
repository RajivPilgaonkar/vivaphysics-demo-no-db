import React, {useRef} from 'react';
import {useFrame} from '@react-three/fiber'
import { useProgress, Html } from '@react-three/drei';

function FallbackLoading () {

  const boxRef = useRef()

  const { progress } = useProgress()

  useFrame ((state, delta) => {
    if (boxRef.current) {
      const speed = 5;
      boxRef.current.rotation.x += (delta/8) * speed;      
      boxRef.current.rotation.z += (delta/8) * speed;        
    }

  });

  return (
    <>
      <Html center>{progress} % loaded</Html>
      <mesh ref={boxRef} >
        <boxGeometry />
        <meshStandardMaterial color="#3399ff" />
      </mesh>
    </>
  );
};

export default FallbackLoading;
