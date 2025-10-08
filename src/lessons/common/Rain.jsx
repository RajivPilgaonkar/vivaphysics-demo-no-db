import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import React, { useRef, useState, useEffect, forwardRef } from 'react';
import { Points, PointMaterial  } from '@react-three/drei';

const numPoints = 800;

const Rain = forwardRef((props,ref) => {

  const theta = (props.theta !== undefined) ? props.theta : 0;

  const [positions] = useState(() => new Float32Array(numPoints * 3));
  const originalXPositions = useRef(new Float32Array(numPoints)); 
  const dummyRef = useRef(0);

  useEffect(()=> {    
    let pointsIndex = 0;
    for (let j=-3; j<10; j++) {
      for (let i=-20; i<20; i++) {
        ref.current.geometry.attributes.position.array[pointsIndex*3] = i;
        ref.current.geometry.attributes.position.array[pointsIndex*3+1] = j;
        ref.current.geometry.attributes.position.array[pointsIndex*3+2] = -2;
        originalXPositions.current[pointsIndex] = i;
        pointsIndex++;  
      }
    }
    dummyRef.current++;
  },[]);

  useFrame((state,delta) => {
    if (ref.current) {
      const geometry = ref.current.geometry;

      // Check if geometry and position attributes are available
      if (geometry && geometry.attributes.position) {
        const posArray = geometry.attributes.position.array;

        // Animate raindrops by moving them downwards
        for (let i = 0; i < posArray.length-1; i += 3) {
          posArray[i] -= delta*2*Math.sin(theta*Math.PI/180);
          posArray[i+1] -= delta*2*Math.cos(theta*Math.PI/180); 

          // Reset raindrop position when it falls below a certain threshold
          if (posArray[i+1] < -3) {
            posArray[i+1] = 10; // Reset to the top
            posArray[i] = originalXPositions.current[Math.floor(i / 3)]; // Reset X to the original X positio            
          }
        }

        // Ensure the position buffer updates
        geometry.attributes.position.needsUpdate = true;
      }
    }
  });

  return (
        <Points ref={ref} positions={positions} visible={true}>
          <PointMaterial
            color={'pink'}
            size={0.15}
            transparent={true}
            side={THREE.DoubleSide}
          />
        </Points>
      )
});

export default Rain;
