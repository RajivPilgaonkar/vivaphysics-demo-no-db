import React, { useEffect, useRef, forwardRef, useState } from 'react';
import * as THREE from 'three';

import './Common.css';

const numVertices = 100; // Number of vertices for the wave

const ShapeWavePolygon = forwardRef((props, ref) => {
  const geometryRef = useRef();
  const dummyRef = useRef(1);

  const origin = (props.origin !== undefined) ? props.origin : [0,0,0];
  const amplitude = (props.amplitude !== undefined && props.amplitude !== null) ? props.amplitude : 1;
  const frequency = (props.frequency !== undefined) ? props.frequency : 1;
  const length = (props.length !== undefined) ? props.length : 10;
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const color = (props.color !== undefined) ? props.color : 'red';
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  const visible = (props.visible !== undefined) ? props.visible : true;
  const segments = numVertices;

  const [vertices] = useState(() => new Float32Array(segments * 3));
  const [geometry] = useState(() => new THREE.BufferGeometry());

  useEffect(() => {
    if (!geometryRef.current) {
      geometryRef.current = new THREE.BufferGeometry();
      geometryRef.current.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    }

    const posArray = geometryRef.current.attributes.position.array;
    const step = length / (segments - 1);

    for (let i = 0; i < segments; i++) {
      const x = i * step;
      const y = amplitude * Math.sin(frequency * x);
      posArray[i * 3] = x;
      posArray[i * 3 + 1] = y;
      posArray[i * 3 + 2] = 0;
    }

    geometryRef.current.attributes.position.needsUpdate = true;
    dummyRef.current++;

    return () => {
      geometry.dispose();
    };
  }, [amplitude, frequency, length, segments, vertices, geometry]);

  const transparent = opacity < 1;

  return (
    <line ref={ref} geometry={geometryRef.current} position={origin} scale={[scale, scale, scale]} visible={visible}>
      <lineBasicMaterial color={color} opacity={opacity} transparent={transparent} />
    </line>
  );
});

export default ShapeWavePolygon;
