import React, { forwardRef, useMemo } from 'react';
import * as THREE from 'three';

const ShellFullThick = forwardRef((props, ref) => {
  const {
    outerRadius = 2,
    innerRadius = 1.9,
    segments = 32,
    color = 'red',
    position = [0, 0, 0],
    visible = true,
    opacity = 1,
    halfRing = false,
    rotation = [-Math.PI / 2, 0, -Math.PI/2],
  } = props;

  const transparent = (opacity < 1) ? true : null;

  const theta = (halfRing === true) ? Math.PI/2 : Math.PI;
  const theta2 = (halfRing === true) ? Math.PI : 2*Math.PI;

  return (
    <group ref={ref} position={position} visible={visible} rotation={rotation}>

      {/* Outer surface */}
      <mesh visible={true}>
        <sphereGeometry args={[outerRadius, segments, segments, 0, theta, 0, Math.PI]} />
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} side={THREE.DoubleSide} />
      </mesh>

      <mesh visible={true}>
        <sphereGeometry args={[innerRadius, segments, segments, 0, theta, 0, Math.PI]} />
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} side={THREE.DoubleSide} />
      </mesh>

      <mesh visible={true}>
        <ringGeometry args={[innerRadius, outerRadius, segments, segments, theta, theta2]} />
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} side={THREE.DoubleSide} />
      </mesh>

      <mesh visible={halfRing} rotation={[0,Math.PI/2,0]}>
        <ringGeometry args={[innerRadius, outerRadius, segments, segments, theta, Math.PI]} />
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} side={THREE.DoubleSide} />
      </mesh>

    </group>
  );
});

export default ShellFullThick;
