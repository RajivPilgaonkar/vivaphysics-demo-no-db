import React, {Suspense, forwardRef, useEffect, useRef, useState} from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';

const Ghost = forwardRef((props, ref) => {

  const groupRef = useRef();

  const [direction, setDirection] = useState(1); // 1 for clockwise, -1 for counter-clockwise
  const rotationSpeed = 0.15; // Adjust this value for faster/slower rotation  

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : [1,1,1];
  
  const ghost = useGLTF('./models/ghost/ghost.glb');

  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * rotationSpeed * direction;
      ref.current.position.y += Math.sin(state.clock.getElapsedTime() * 2) * 0.005; // Float effect

      if (ref.current.rotation.y > Math.PI / 8) { // 90 degrees
        setDirection(-1); // Switch to counter-clockwise
      } else if (ref.current.rotation.y < -Math.PI / 8) { // -90 degrees
        setDirection(1); // Switch to clockwise
      }      
    }
  });  

  /*=====================================================================*/
  return (
    <>
      <Suspense>
        <>
          <group ref={ref} position={position} scale={scale}>          
            <primitive                
              object={ghost.scene} 
              position={[0, 0, 0]} 
            />
          </group>
        </>
      </Suspense>
    </>
  );
});

export default Ghost;
