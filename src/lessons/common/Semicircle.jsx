import React, { forwardRef } from 'react';
import { Extrude } from '@react-three/drei';
import * as THREE from 'three';

const Semicircle = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const radius = (props.radius !== undefined) ? props.radius : 1;
  const color = (props.color !== undefined) ? props.color : "lightblue";
  const visible = (props.visible !== undefined) ? props.visible : true;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const depth = props.depth || 0.05;

  const transparent = (opacity < 1) ? true : null;

  // Define the 2D semicircle shape
  const shape = React.useMemo(() => {
    const semicircleShape = new THREE.Shape();
    semicircleShape.moveTo(0, 0);
    semicircleShape.absarc(0, 0, radius, Math.PI, 0, false);
    semicircleShape.lineTo(0, 0); // Close the shape
    return semicircleShape;
  }, [radius]);

  // Extrusion settings (depth defines the thickness)
  const extrudeSettings = {
    depth: depth, // thickness of the hemisphere
    bevelEnabled: false, // no bevel for a simple hemisphere
  };

  return (
    <mesh ref={ref} position={position} scale={scale} visible={visible} rotation={[0,0,180*Math.PI/180]} >
      <Extrude args={[shape, extrudeSettings]}>
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
      </Extrude>
    </mesh>
  );
});

export default Semicircle;
