import React, {forwardRef} from 'react';
import { Extrude } from '@react-three/drei';
import * as THREE from 'three';

const SemiCircularTrack = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const radius = (props.radius !== undefined) ? props.radius : 1;
  const width = (props.width !== undefined) ? props.width : 0.25;
  const color = (props.color !== undefined) ? props.color : '#99ccff';
  const depth = (props.depth !== undefined) ? props.depth : 0.1;
  const extrude = (props.extrude !== undefined) ? props.extrude : true;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  
  // Define the 2D triangle shape
  const shape = React.useMemo(() => {
    const trackShape = new THREE.Shape();
    trackShape.moveTo(0, -radius);  // Start at the base
    for (let theta=270; theta>=180; theta--) {
      trackShape.lineTo(radius*Math.cos(theta*Math.PI/180),radius*Math.sin(theta*Math.PI/180));
    }
    trackShape.lineTo(-radius - width, 0);  // Start at the base
    trackShape.lineTo(-radius - width, -radius - width);  // Start at the base
    trackShape.lineTo(radius + width, -radius - width);  // Start at the base
    trackShape.lineTo(radius + width, 0);  // Start at the base
    for (let theta=360; theta>=270; theta--) {
      trackShape.lineTo(radius*Math.cos(theta*Math.PI/180),radius*Math.sin(theta*Math.PI/180));
    }
    return trackShape;
  }, [radius]);

  // Extrusion settings (depth defines the thickness)
  const extrudeSettings = {
    depth: depth, // thickness of the wedge
    bevelEnabled: false, // no bevel for a simple wedge
  };

  const transparent = (opacity < 1) ? true : null;

  return (
    <mesh ref={ref} position={position} scale-x={scale} scale-y={scale}>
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

export default SemiCircularTrack;
