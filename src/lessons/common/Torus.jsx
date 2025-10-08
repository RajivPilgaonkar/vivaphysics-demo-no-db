import React, { forwardRef } from 'react';

const Torus = forwardRef((props, ref) => {
  const position = props.position !== undefined ? props.position : [0, 0, 0];
  const color = props.color !== undefined ? props.color : '#ff8000';
  const radius = props.radius !== undefined ? props.radius : 1; // main radius
  const tube = props.tube !== undefined ? props.tube : 0.2;     // tube radius
  const radialSegments = props.radialSegments !== undefined ? props.radialSegments : 16;
  const tubularSegments = props.tubularSegments !== undefined ? props.tubularSegments : 100;
  const scale = props.scale !== undefined ? props.scale : 1;
  const opacity = props.opacity !== undefined ? props.opacity : 1;
  const visible = props.visible !== undefined ? props.visible : true;
  const arc = props.arc !== undefined ? props.arc : 2*Math.PI;

  const transparent = opacity < 1 ? true : false;

  return (
    <group ref={ref} visible={visible} scale={scale} position={position}>
      <mesh>
        <torusGeometry args={[radius, tube, radialSegments, tubularSegments, arc]} />
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
      </mesh>
    </group>
  );
});

export default Torus;
