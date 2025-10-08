import React, { forwardRef, useRef } from 'react';
import { Line } from "@react-three/drei";
import Label from './Label';
import * as THREE from 'three';
import Box from './Box';

const PulleyCabin = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const radius = (props.radius !== undefined) ? props.radius : 1;
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const color = (props.color !== undefined) ? props.color : "#d6d6c2";
  const visible = (props.visible !== undefined) ? props.visible : true;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  

  const transparent = (opacity < 1) ? true : null;

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale} visible={visible}>
      <mesh position={[-1.5,0,0]}>
        <boxGeometry args={[0.2,3.2,1]} />
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
      </mesh>
      <mesh position={[0,1.5,0]}>
        <boxGeometry args={[3,0.2,1]} />
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
      </mesh>
      <mesh position={[0,-1.5,0]}>
        <boxGeometry args={[3,0.2,1]} />
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
      </mesh>
    </group>    
  );
});

export default PulleyCabin;
