import React, {forwardRef} from 'react';
import * as THREE from 'three';
import Label from './Label';

const Circle = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,-3,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const color = (props.color !== undefined) ? props.color : 'green';
  const radius = (props.radius !== undefined) ? props.radius : 1;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const fromTheta = (props.fromTheta !== undefined) ? props.fromTheta : 0;
  const toTheta = (props.toTheta !== undefined) ? props.toTheta : 360;
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : [0,0,0];
  let labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const onClick = (props.onClick !== undefined) ? props.onClick : null;

  //const transparent = (opacity < 1) ? true : null;
  const transparent = opacity < 1;
  
  return (
    <>
      <mesh ref={ref} visible={visible} position={position} rotation={rotation} onClick={onClick}>
        <circleGeometry args={[radius,32,fromTheta*Math.PI/180,toTheta*Math.PI/180]}/>
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} side={THREE.DoubleSide} depthWrite={false}/>
        {hasLabel &&
          <Label visible={visible} ref={labelRef} position={labelPosition} rTheta={labelRTheta} style={labelStyle} labelDiv={labelDiv}/>
        }
      </mesh>
    </>
  );
});

export default Circle;
