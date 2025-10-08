import React, { forwardRef, useMemo } from 'react';
import * as THREE from 'three';

const TruncatedConeShell = forwardRef((props, ref) => {
  const {
    radius = 2,
    height = 0.2,
    theta = 60,
    segments = 32,
    color = 'red',
    position = [0, 0, 0],
    visible = true,
    opacity = 1,
    rotation = [0, 0, 0],
    thetaStart = 0,
    thetaLength = 2*Math.PI,
    openEnded = true
  } = props;


  const topRadius = radius - height/Math.tan(theta*Math.PI/180);

  const transparent = (opacity < 1) ? true : null;

  return (
    <group ref={ref} position={position} visible={visible} rotation={rotation}>

      <mesh>
        <cylinderGeometry args={[topRadius, radius, height, segments, 1, openEnded, thetaStart, thetaLength]} />
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} side={THREE.DoubleSide} />
      </mesh>

    </group>
  );
});

export default TruncatedConeShell;
