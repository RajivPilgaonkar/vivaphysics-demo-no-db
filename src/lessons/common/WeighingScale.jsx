import React, { forwardRef } from 'react';
import { Html } from '@react-three/drei';

const WeighingScale = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const color = (props.color !== undefined) ? props.color : '#80d4ff';
  const radius = (props.radius !== undefined) ? props.radius : 1;
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  const visible = (props.visible !== undefined) ? props.visible : true;
  const reading = (props.reading !== undefined) ? props.reading : "0.00";
  const textColor = (props.textColor !== undefined) ? props.textColor : "black";
  const textSize = (props.textSize !== undefined) ? props.textSize : 1;
  const onClick = (props.onClick !== undefined) ? props.onClick : null;

  const transparent = (opacity < 1) ? true : null;

  return (
    <group ref={ref} position={position} visible={visible} scale={scale}>
      {/* Disc */}
      <mesh onClick={onClick}>
        <circleGeometry args={[radius, 64]} />
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
      </mesh>

      {/* Large Text for Display */}
      <Html position={[0, 0, 0.1]} center>
        <div style={{
          fontSize: `${textSize}em`,
          fontWeight: 'bold',
          color: textColor,
          textAlign: 'center',
          background: 'rgba(255, 255, 255, 0.6)', // Semi-transparent background
          padding: '5px 10px',
          borderRadius: '5px',
          userSelect: 'none'
        }}>
          {reading}
        </div>
      </Html>
    </group>
  );
});

export default WeighingScale;
