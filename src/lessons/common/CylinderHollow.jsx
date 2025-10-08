import React, {forwardRef} from 'react';
import { Extrude } from '@react-three/drei';
import * as THREE from 'three';

const CylinderHollow = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const color = (props.color !== undefined) ? props.color : '#99ccff';
  const depth = (props.depth !== undefined) ? props.depth : 0.1;
  const innerRadius = (props.innerRadius !== undefined) ? props.innerRadius : 0.4;
  const outerRadius = (props.outerRadius !== undefined) ? props.outerRadius : 0.5;
  const extrude = (props.extrude !== undefined) ? props.extrude : true;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  const visible = (props.visible !== undefined) ? props.visible : true;
  
  // Define the 2D triangle shape
  const shape = React.useMemo(() => {

    const cylinderShape = new THREE.Shape();

    cylinderShape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false)

    const hole = new THREE.Path()
    hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true)
    cylinderShape.holes.push(hole)

    return cylinderShape;
  }, [outerRadius, innerRadius]);

  // Extrusion settings (depth defines the thickness)
  const extrudeSettings = {
    depth: depth, // thickness of the wedge
    bevelEnabled: false, // no bevel for a simple wedge
  };

  const transparent = (opacity < 1) ? true : null;

  return (
    <mesh ref={ref} position={position} scale-x={scale} scale-y={scale} rotation={rotation} visible={visible}>
      {extrude ?
        <Extrude args={[shape, extrudeSettings]}>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        </Extrude>
      :
        <>
          <shapeGeometry args={[shape]} />
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        </>
      }
    </mesh>
  );
});

export default CylinderHollow;
