import React, {forwardRef} from 'react';
import { useFrame } from '@react-three/fiber';
import { Extrude } from '@react-three/drei';
import * as THREE from 'three';

const Leaf = forwardRef((props, ref) => {

  const visible = (props.visible !== undefined) ? props.visible : true;
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;


  // Define the 2D triangle shape
  const shape = React.useMemo(() => {
    const heartShape = new THREE.Shape();
  
    const x = 0, y = 0;
    heartShape.moveTo(x, y);
    heartShape.bezierCurveTo(x, y + 1.5, x - 1.5, y + 1.5, x - 1.5, y); // Left curve
    heartShape.bezierCurveTo(x - 1.5, y - 1.5, x, y - 2.5, x, y - 3);    // Bottom tip
    heartShape.bezierCurveTo(x, y - 2.5, x + 1.5, y - 1.5, x + 1.5, y); // Right curve
    heartShape.bezierCurveTo(x + 1.5, y + 1.5, x, y + 1.5, x, y);       // Close shape
  
    return heartShape;
  }, []);
  
  // Extrusion settings (depth defines the thickness)
  const extrudeSettings = {
    depth: 0.1, // thickness of the wedge
    bevelEnabled: false, // no bevel for a simple wedge
  };

  return (
    <mesh ref={ref} position={position} visible={visible} rotation={rotation} scale={scale}>
      {/* Extrude the heart shape to create a thin leaf */}
      <shapeGeometry />
      <Extrude args={[shape, extrudeSettings]}>
        <meshStandardMaterial color="green" side={THREE.DoubleSide}/>
      </Extrude>
    </mesh>  );
});

export default Leaf;
