import React, { useEffect, useRef, useState, forwardRef } from 'react';
import * as THREE from 'three';

const BankedTrack = forwardRef((props, ref) => {
  const geometryRef = useRef();

  const innerRadius = props.innerRadius !== undefined ? props.innerRadius : 5;
  const width = props.width !== undefined ? props.width : 2;
  const segments = props.segments !== undefined ? props.segments : 64;
  const color = props.color !== undefined ? props.color : 'red';
  const visible = props.visible !== undefined ? props.visible : true;
  const opacity = props.opacity !== undefined ? props.opacity : 1;
  const position = props.position !== undefined ? props.position : [0,0,0];

  const transparent = opacity < 1 ? true : null;

  const outerRadius = innerRadius + width;

  useEffect(() => {
    const geometry = new THREE.RingGeometry(innerRadius, outerRadius, segments, 1);
    geometryRef.current = geometry;

    return () => {
      geometry.dispose();
    };
  }, [innerRadius, outerRadius, segments]);  

  return (
    <mesh ref={ref} visible={visible} rotation-x={-Math.PI / 2} position={position}>
      <ringGeometry args={[innerRadius, outerRadius, segments, 1]} />
      <meshStandardMaterial color={color} side={THREE.DoubleSide} opacity={opacity} transparent={transparent} depthWrite={false}/>
    </mesh>    
  );
});

export default BankedTrack;
