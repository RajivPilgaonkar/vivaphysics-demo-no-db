import React, { forwardRef, useRef, useEffect } from 'react';
import * as THREE from 'three';

const ParabolicDottedLine = forwardRef((props, ref) => {
  const start = props.start !== undefined ? props.start : [-4, 0, 0];
  const end = props.end !== undefined ? props.end : [4, 0, 0];
  const color = props.color !== undefined ? props.color : 'white';
  const opacity = props.opacity !== undefined ? props.opacity : 1;
  const dashSize = props.dashSize !== undefined ? props.dashSize : 0.1;
  const gapSize = props.gapSize !== undefined ? props.gapSize : 0.1;
  const visible = props.visible !== undefined ? props.visible : true;
  const theta = props.theta !== undefined ? props.theta : 60;

  const geometryRef = useRef();

  // For initialization only (optional: set a default angle)
  useEffect(() => {
    const angleDeg = theta;
    const segments = 20;
    const points = [];
    const startVec = new THREE.Vector3(...start);
    const endVec = new THREE.Vector3(...end);
    const height = Math.tan((angleDeg * Math.PI) / 180); // adjust curve height via angle

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const x = THREE.MathUtils.lerp(startVec.x, endVec.x, t);
      const y = startVec.y + 4 * height * t * (1 - t);
      points.push(x, y, 0);
    }

    geometryRef.current.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(points, 3)
    );
    geometryRef.current.computeBoundingSphere();
    geometryRef.current.attributes.position.needsUpdate = true;
  }, []);

  return (
    <group ref={ref} visible={visible}>
      <line>
        <bufferGeometry ref={geometryRef} />
        <lineDashedMaterial
          attach="material"
          color={color}
          transparent={opacity < 1}
          opacity={opacity}
          dashSize={dashSize}
          gapSize={gapSize}
        />
      </line>
    </group>
  );
});

export default ParabolicDottedLine;
