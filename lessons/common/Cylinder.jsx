import React, { forwardRef, useRef } from 'react';

const Cylinder = forwardRef((props,ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const color = (props.color !== undefined) ? props.color : '#ff8000';
  const radius = (props.radius !== undefined) ? props.radius : 0.05;
  const height = (props.height !== undefined) ? props.height : 2;
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;

  const transparent = (opacity < 1) ? true : null;

  return (
    <>
      <group ref={ref} visible={visible} scale={scale} position={position}>
        <mesh >
          <cylinderGeometry args={[radius,radius,height,32]}/>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
        </mesh>
      </group>
    </>
  );
});

export default Cylinder;
