import React, { forwardRef } from 'react';
import * as THREE from 'three';

const RingStackInstances = forwardRef((props, ref) => {
  const {
    outerRadius = 2, 
    segments = 32, 
    color = 'red', 
    position = [0, 0, 0], 
    visible = true,
    opacity = 1,
    theta = Math.PI,
    numSlices = 10,
  } = props;

  const thickness = outerRadius/numSlices;

  const transparent = (opacity < 1) ? true : null;

  const geometry = new THREE.RingGeometry(1-thickness, 1, segments, 1, 0, theta);  
  const material = new THREE.MeshStandardMaterial({
    color: color, opacity: opacity, transparent: transparent
  });

  // Convert shape into geometry
 return (
    <group ref={ref} position={position} visible={visible}>
      {[...Array(numSlices)].map((_, i) => {
        const oRadius = outerRadius - thickness*i - 0.05;
        const iRadius = (oRadius >= thickness) ? oRadius - thickness + 0.05 : 0;

        return (
          <mesh key={i} position={[0, 0, 0.01 * i]}>
            <ringGeometry args={[iRadius, oRadius, segments, 1, 0, theta]} />
            <meshStandardMaterial
              color={color}
              opacity={opacity}
              transparent={transparent}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );

});


export default RingStackInstances;
