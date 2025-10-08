import React, { useRef, useEffect, forwardRef } from "react";
import * as THREE from "three";
import { extend, useFrame } from "@react-three/fiber";

const ShapePolygonSkeleton = forwardRef((props,ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const points = (props.points !== undefined) ? props.points : [[0,0,0],[1,0,0]];
  const color = (props.color !== undefined) ? props.color : 'red';  
  const closeSurface = (props.closeSurface !== undefined) ? props.closeSurface : true;  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  
  useEffect(() => {
    if (!ref.current) return;

    // Close the shape by repeating the first point        
    let vertices = [...points, points[0]].map((p) => new THREE.Vector3(...p));

    if (!closeSurface) {
      vertices = [...points].map((p) => new THREE.Vector3(...p));
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(vertices);
    ref.current.geometry = geometry;

  }, [points]);

  const transparent = (opacity < 1) ? true : null;

  return (
    <line ref={ref} position={position}>
      <bufferGeometry />
      <lineBasicMaterial color={color} opacity={opacity} transparent={transparent}/>
    </line>
  );
});

export default ShapePolygonSkeleton;
