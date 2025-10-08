import React, { forwardRef, useMemo } from 'react';
import * as THREE from 'three';

const BoxStackInstances = forwardRef((props, ref) => {
  const {
    coneHeight = 6,
    coneWidth = 4,
    boxDepth = 0.05,
    segments = 32,
    color = 'red',
    position = [0, 0, 0],
    visible = true,
    opacity = 0.1,
    numSlices = 10,
    rotation = [0, 0, 0],
  } = props;

  const boxHeight =  coneHeight/numSlices;
  const triangleTheta = Math.atan2(coneWidth/2, coneHeight);

  const transparent = opacity < 1;

  return (
    <group ref={ref} position={position} visible={visible} rotation={rotation}>
      {[...Array(numSlices)].map((_, i) => {

        const h = coneHeight - i*boxHeight;
        const w = h*Math.tan(triangleTheta);
        
        return (
          <mesh
            key={i}
            position={[0, i*boxHeight + 0.5*boxHeight, i*0.01]}
            visible={visible}
          >
            <boxGeometry args={[2*w,boxHeight*0.98,boxDepth]} />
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

export default BoxStackInstances;
