import React, { useEffect, useRef, forwardRef, useState } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';

import './Common.css';

const ShapeParabolaWire = forwardRef((props, ref) => {
  const dummyRef = useRef(1);

  const origin = (props.origin !== undefined) ? props.origin : [0, 0, 0];
  const a = (props.a !== undefined) ? props.a : 1;
  const range = (props.range !== undefined) ? props.range : 5;
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const color = (props.color !== undefined) ? props.color : 'red';
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  const visible = (props.visible !== undefined) ? props.visible : true;
  const segments = (props.segments !== undefined) ? props.segments : 100;
  
  const [points, setPoints] = useState([]);

  useEffect(() => {
    if (range <= 0 || a === 0 || segments < 2) {
      setPoints([]);
      return;
    }

    const step = (2 * range) / (segments - 1);
    const newPoints = [];

    for (let i = 0; i < segments; i++) {
      const x = -range + i * step;
      const y = (x * x) / (4 * a);
      newPoints.push(new THREE.Vector3(x, y, 0));
    }

    setPoints(newPoints);
  }, [a, range, segments]);

  // Don’t render until valid points are available
  if (points.length < 2) return null;
  
  return (
    <Line
      ref={ref}
      points={points}
      color={color}
      position={origin}
      scale={[scale, scale, scale]}
      visible={visible}
      opacity={opacity}
      transparent={opacity < 1}
      lineWidth={3} // optional, only works with WebGL2
      dashed={false}
    />
  );
});

export default ShapeParabolaWire;
