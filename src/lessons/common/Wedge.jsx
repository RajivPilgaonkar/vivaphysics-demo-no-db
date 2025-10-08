import React, {forwardRef} from 'react';
import { Extrude } from '@react-three/drei';
import * as THREE from 'three';

const Wedge = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const angle = (props.angle !== undefined) ? props.angle : 25;
  const depth = (props.depth !== undefined) ? props.depth : 0.1;
  const color = (props.color !== undefined) ? props.color : 'orange';
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  
  // Define the 2D triangle shape
  const shape = React.useMemo(() => {
    const triangleShape = new THREE.Shape();
    triangleShape.moveTo(0, 0);  // Start at the base
    triangleShape.lineTo(1, 0);  // Base of the triangle
    triangleShape.lineTo(1, Math.tan(angle*Math.PI/180));  // Apex of the triangle
    triangleShape.lineTo(0, 0);  // Close the shape
    return triangleShape;
  }, []);

  // Extrusion settings (depth defines the thickness)
  const extrudeSettings = {
    depth: depth, // thickness of the wedge
    bevelEnabled: false, // no bevel for a simple wedge
  };

  const transparent = (opacity < 1) ? true : null;

  return (
    <mesh ref={ref} position={position} scale-x={scale} scale-y={scale}>
      <Extrude args={[shape, extrudeSettings]}>
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
      </Extrude>
    </mesh>
  );
});

export default Wedge;
