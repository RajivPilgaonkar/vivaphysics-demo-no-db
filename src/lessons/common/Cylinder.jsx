import React, { forwardRef, useRef } from 'react';
import Label from './Label';

const Cylinder = forwardRef((props,ref) => {

  let position = (props.position !== undefined) ? props.position : [0,0,0];
  let rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const color = (props.color !== undefined) ? props.color : '#ff8000';
  const radius = (props.radius !== undefined) ? props.radius : 0.05;
  const height = (props.height !== undefined) ? props.height : 2;
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;
  const segments = (props.segments !== undefined) ? props.segments : 32;

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : undefined;
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const rTheta = (hasLabel) ? [labelRTheta[0],labelRTheta[1],0] : {};

  const transparent = (opacity < 1) ? true : null;

  return (
    <>
      <group ref={ref} visible={visible} scale={scale} position={position} rotation={rotation}>
        <mesh >
          <cylinderGeometry args={[radius,radius,height,segments]}/>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
          {hasLabel && 
            <Label ref={labelRef} visible={visible} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} />
          }
        </mesh>
      </group>
    </>
  );
});

export default Cylinder;
