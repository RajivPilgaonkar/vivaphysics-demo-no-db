import React, { forwardRef } from 'react';
import Label from './Label';

const Ring = forwardRef((props, ref) => {
  const position = (props.position !== undefined) ? props.position : [0, -3, 0];
  const color = (props.color !== undefined) ? props.color : 'green';
  const radius = (props.radius !== undefined) ? props.radius : 1; // Main radius of the ring  
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0]; // Main radius of the ring  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  const visible = (props.visible  !== undefined) ? props.visible : true;
  const fromTheta = (props.fromTheta !== undefined) ? props.fromTheta : 0;
  const toTheta = (props.toTheta !== undefined) ? props.toTheta : 360;
  const onClick = (props.onClick !== undefined) ? props.onClick : null;
  const tubeThickness = (props.tubeThickness !== undefined) ? props.tubeThickness : 0.1;
  const radialSegments = (props.radialSegments !== undefined) ? props.radialSegments : 32;
  const tubularSegments = (props.tubularSegments !== undefined) ? props.tubularSegments : 64;
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : undefined;
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const rTheta = (hasLabel) ? [labelRTheta[0],labelRTheta[1],0] : {};

  const transparent = (opacity < 1) ? true : null;

  return (
    <mesh ref={ref} visible={visible} position={position} onClick={onClick} rotation={rotation}>
      <torusGeometry 
        args={[
          radius, // Ring radius
          tubeThickness, // Ring thickness
          radialSegments, // Radial segments
          tubularSegments, // Tubular segments
          (toTheta - fromTheta) * Math.PI / 180 // Partial ring angle
        ]} 
      />      
      <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
      {hasLabel && 
        <Label visible={visible} ref={labelRef} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} />
      }
    </mesh>
  );
});

export default Ring;
