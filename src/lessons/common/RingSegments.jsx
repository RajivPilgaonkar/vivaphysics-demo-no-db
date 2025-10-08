import React, { forwardRef, useMemo } from 'react';
import * as THREE from 'three';
import Label from './Label';

const RingSegments = forwardRef((props, ref) => {
  const {
    outerRadius = 1,
    innerRadius = 0.8,
    segments = 32,
    color = 'red',
    position = [0, 0, 0],
    visible = true,
    opacity = 1,
    rotation = [0, 0, 0],
    thetaFrom = 0,
    thetaTo = 2*Math.PI,
  } = props;

  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : undefined;
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const rTheta = (hasLabel) ? [labelRTheta[0],labelRTheta[1],0] : {};

  const transparent = (opacity < 1) ? true : null;

  return (
    <mesh ref={ref} position={position} visible={visible} rotation={rotation}>
      <ringGeometry args={[innerRadius, outerRadius, segments, segments, thetaFrom, thetaTo]} />
      <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} side={THREE.DoubleSide} />
      {hasLabel && 
        <Label visible={visible} ref={labelRef} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} />
      }
    </mesh>
  );
});

export default RingSegments;
