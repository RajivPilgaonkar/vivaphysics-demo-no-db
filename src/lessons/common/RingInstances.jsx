import React, { forwardRef } from 'react';
import { Shape } from 'three';
import { Instances, Instance } from '@react-three/drei';
import * as THREE from 'three';

const RingInstances = forwardRef((props, ref) => {
  const {
    innerRadius = 1, 
    outerRadius = 2, 
    segments = 32, 
    color = 'red', 
    position = [0, 0, 0], 
    visible = true,
    opacity = 1,
    theta = Math.PI,
    numSlices = 10,
  } = props;

  const dTheta = theta/numSlices;

  // Define the quarter ring shape
  const shape = new Shape();

  // Start at the inner bottom-left corner
  shape.moveTo(0, 0);

  // First straight side (vertical)
  //shape.lineTo(0, outerRadius);

  // Second straight side (horizontal)
  //shape.lineTo(outerRadius, outerRadius);

  // Outer curved edge (clockwise quarter-circle)
  shape.absarc(0, 0, outerRadius, dTheta-1*Math.PI/180, 0, true);

  // Inner curved edge (counterclockwise quarter-circle)
  shape.absarc(0, 0, innerRadius, 0, dTheta-1*Math.PI/180, false);

  const transparent = (opacity < 1) ? true : null;

  const geometry = new THREE.ShapeGeometry(shape, segments);  
  const material = new THREE.MeshStandardMaterial({
    color: color, opacity: opacity, transparent: transparent
  });

  // Convert shape into geometry
  return (
    <Instances ref={ref} limit={20} geometry={geometry} material={material} visible={visible}>
      {[...Array(numSlices)].map((_,i) => {
        return(
          <Instance                          
            key={i}
            position={[position[0],position[1],position[2]+0.02]}
            scale={[1,1,1]}
            rotation={[0,0,i*dTheta]}
          ></Instance>
        )
      })}

    </Instances>

  );
});


export default RingInstances;
