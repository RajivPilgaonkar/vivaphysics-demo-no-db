import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';

const PotentialEnergySurface = ({ size = 8, segments = 100, position=[0,0,0] }) => {
  const meshRef = useRef();

  // Create the geometry
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = x ** 3 - 27 * x + y ** 3 - 48 * y;
      pos.setZ(i, z / 100); // Scale down for visibility
    }

    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, [size, segments]);

  return (
    <group position={position}>
      <mesh ref={meshRef} geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="lightblue" wireframe={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export default PotentialEnergySurface;

