import React from 'react';
import * as THREE from 'three';
import { SphereGeometry, BufferGeometry, Float32BufferAttribute } from 'three';

function Hemisphere () {

  // Create the hemispherical geometry
  const geometry = new SphereGeometry(5, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2);
  // Use a custom buffer geometry to exclude the top half
  const customGeometry = new BufferGeometry();
  customGeometry.setAttribute('position', new Float32BufferAttribute(geometry.attributes.position.array, 3));

  return (
    <mesh geometry={customGeometry} scale={0.5} rotation-x={Math.PI}>
      <meshStandardMaterial color="pink" side={THREE.DoubleSide} />
    </mesh>
  );
};

export default Hemisphere;
