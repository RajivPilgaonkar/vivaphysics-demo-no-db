import React, {forwardRef} from 'react';
import { Extrude } from '@react-three/drei';
import * as THREE from 'three';

const Incline = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const angle = (props.angle !== undefined) ? props.angle : 25;
  const color = (props.color !== undefined) ? props.color : '#99ccff';
  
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
    depth: 0.5, // thickness of the wedge
    bevelEnabled: false, // no bevel for a simple wedge
  };

  return (
    <mesh ref={ref} position={position} scale-x={scale} scale-y={scale}>
      <Extrude args={[shape, extrudeSettings]}>
        <meshStandardMaterial color={color} />
      </Extrude>
    </mesh>
  );
});

export default Incline;
