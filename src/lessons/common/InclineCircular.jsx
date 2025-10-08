import React, { forwardRef } from 'react';
import { Extrude } from '@react-three/drei';
import * as THREE from 'three';

const InclineCircular = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0, 0, 0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0, 0, 0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const radius = (props.radius !== undefined) ? props.radius : 1; // replaces "angle"
  const color = (props.color !== undefined) ? props.color : '#99ccff';
  const depth = (props.depth !== undefined) ? props.depth : 0.1;
  const extrude = (props.extrude !== undefined) ? props.extrude : true;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;

  // Define the 2D quarter-circle shape
  const shape = React.useMemo(() => {
    const arcShape = new THREE.Shape();
      arcShape.moveTo(0, 0);
      arcShape.lineTo(0, radius);    
      for (let i=180; i<= 270; i++) {
        arcShape.lineTo(radius+radius*Math.cos(i*Math.PI/180),radius+radius*Math.sin(i*Math.PI/180),position.z);
      }
      arcShape.lineTo(0, 0);    
      return arcShape;
  }, [radius]);

  // Extrusion settings
  const extrudeSettings = {
    depth: depth,
    bevelEnabled: false,
  };

  const transparent = (opacity < 1) ? true : null;

  return (
    <mesh ref={ref} position={position} scale-x={scale} scale-y={scale} rotation={rotation}>
      {extrude ?
        <Extrude args={[shape, extrudeSettings]}>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        </Extrude>
        :
        <>
          <shapeGeometry args={[shape]} />
          <meshStandardMaterial color={color}  opacity={opacity} transparent={transparent}/>
        </>
      }
    </mesh>
  );
});

export default InclineCircular;
