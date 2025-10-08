import React, {useRef, useState, forwardRef} from 'react';
import Label from './Label';
import {useSpring, animated, config } from '@react-spring/three';

const Dial = forwardRef((props, ref) => {

  //const dotRef = useRef()

  const [dotHovered, setDotHovered] = useState(false);    

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const color = (props.color !== undefined) ? props.color : 'red';
  const radius = (props.radius !== undefined) ? props.radius : 0.1;
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;  

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : [radius+0.3,90,0.2];
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const {scale} = useSpring({
    scale: dotHovered ? 1.50 : 1,
    config: config.molasses,
  });

  const transparent = (opacity < 1) ? true : null;

  return (
    <>
      <animated.mesh ref={ref/*dotRef*/} visible={visible} position={position} scale={scale}
        onPointerOver={() => setDotHovered(true)}
        onPointerOut={() => setDotHovered(false)}
      >
        <circleGeometry args={[radius,64]}/>
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        {hasLabel &&
          <Label visible={visible} position={labelPosition} rTheta={labelRTheta} style={labelStyle} labelDiv={labelDiv}/>
        }
      </animated.mesh>
    </>
  );
  
});

export default Dial;
