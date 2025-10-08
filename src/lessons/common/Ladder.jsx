import React, { forwardRef, useRef } from 'react';
import Label from './Label';

const Ladder = forwardRef((props,ref) => {

  let position = (props.position !== undefined) ? props.position : [0,0,0];
  let rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const color = (props.color !== undefined) ? props.color : '#ff8000';
  const radius = (props.radius !== undefined) ? props.radius : 0.05;
  const height = (props.height !== undefined) ? props.height : 2;
  const width = (props.width !== undefined) ? props.width : 1;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const segments = (props.segments !== undefined) ? props.segments : 32;
  const numSteps = (props.numSteps !== undefined) ? props.numSteps : 5;

  const transparent = (opacity < 1) ? true : null;

  const stepSpacing = height / (numSteps + 1);

  return (
    <>
      <group ref={ref} visible={visible} position={position} rotation={rotation}>
        <mesh position={[-width/2,0,0]}>
          <cylinderGeometry args={[radius,radius,height,segments]}/>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
        </mesh>
        <mesh position={[width/2,0,0]}>
          <cylinderGeometry args={[radius,radius,height,segments]}/>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
        </mesh>

        {Array.from({ length: numSteps }, (_, i) => {
          const y = -height / 2 + (i + 1) * stepSpacing; // evenly spaced
          return (
            <mesh
              key={i}
              position={[0, y, 0]}
              rotation={[0, 0, Math.PI / 2]} // rotate rung to be horizontal
            >
              <cylinderGeometry
                args={[radius * 0.8, radius * 0.8, width, segments]}
              />
              <meshStandardMaterial
                color={color}
                opacity={opacity}
                transparent={transparent}
              />
            </mesh>
          );
        })}        
        
      </group>
    </>
  );
});

export default Ladder;
