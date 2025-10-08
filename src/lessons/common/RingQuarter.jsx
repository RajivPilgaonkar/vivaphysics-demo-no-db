import React, { forwardRef } from 'react';
import { Extrude } from '@react-three/drei';
import { Shape } from 'three';

const RingQuarter = forwardRef((props, ref) => {
  const {
    innerRadius = 1, 
    outerRadius = 2, 
    segments = 32, 
    color = 'red', 
    position = [0, 0, 0], 
    visible = true,
    opacity = 1,
    extrude = false,
    depth = 0.1,
    theta = Math.PI/2
  } = props;

  // Define the quarter ring shape
  const shape = new Shape();

  // Start at the inner bottom-left corner
  shape.moveTo(0, 0);

  // First straight side (vertical)
  shape.lineTo(0, outerRadius);

  // Second straight side (horizontal)
  shape.lineTo(outerRadius, outerRadius);

  // Outer curved edge (clockwise quarter-circle)
  shape.absarc(0, 0, outerRadius, theta, 0, true);

  // Inner curved edge (counterclockwise quarter-circle)
  shape.absarc(0, 0, innerRadius, 0, theta, false);

  // Extrusion settings (depth defines the thickness)
  const extrudeSettings = {
    depth: depth, // thickness of the wedge
    bevelEnabled: false, // no bevel for a simple wedge
  };

  const transparent = (opacity < 1) ? true : null;

  // Convert shape into geometry
  return (
    <mesh ref={ref} visible={visible} position={position}>
      {extrude ?
        <Extrude args={[shape, extrudeSettings]}>
          <meshStandardMaterial color={color} side={2} opacity={opacity} transparent={transparent}/>
        </Extrude>
      :
        <>
          <shapeGeometry args={[shape, segments]} />
          <meshStandardMaterial color={color} side={2} opacity={opacity} />
        </>
      }
    </mesh>
  );
});

export default RingQuarter;
