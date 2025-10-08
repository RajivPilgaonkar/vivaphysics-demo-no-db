import React, { forwardRef, useRef, useMemo } from 'react';
import { Line } from "@react-three/drei";
import Label from './Label';
import * as THREE from 'three';

const StringBob = forwardRef((props, ref) => {

  const labelRef = useRef();

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const radius = (props.radius !== undefined) ? props.radius : 0.2;
  const stringLength = (props.stringLength !== undefined) ? props.stringLength : 1;
  const theta = (props.theta !== undefined) ? props.theta : -90;
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const color = (props.color !== undefined) ? props.color : "#d6d6c2";
  const stringColor = (props.stringColor !== undefined) ? props.stringColor : "#ffbf00";
  const visible = (props.visible !== undefined) ? props.visible : true;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const linewidth = (props.lineWidth !== undefined) ? props.lineWidth : 2;  
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const stringVisible = (props.stringVisible !== undefined) ? props.stringVisible : true;  
  let points = (props.points !== undefined) ? props.points : [[0,0,0],[0,-stringLength,0]];
  const stringRef = (props.stringRef !== undefined) ? props.stringRef : null;
  const invert = (props.invert !== undefined) ? props.invert : false;

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : undefined;
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const rTheta = (hasLabel) ? [labelRTheta[0],labelRTheta[1],0] : {};

  const transparent = (opacity < 1) ? true : null;

  let factor = 1;

  if (invert) {
    points = [[0,0,0],[0,stringLength,0]];
    factor = -1;
  }

  // Function to create a line
  const createLine = (start, end) => {

    let vPoints = [[start.x, start.y, start.z],[end.x, end.y, end.z]];
    if (invert) {
      vPoints = [[end.x, end.y, end.z],[start.x, start.y, start.z]];
    }

    return (
      <group ref={stringRef}>
        <Line
          points={vPoints}
          color={stringColor}
          lineWidth={linewidth}
          opacity={opacity}
          visible={stringVisible}
        />
      </group>
      )

  };  

  const lineStart = useMemo(
    () => new THREE.Vector3(points[0][0], points[0][1], points[0][2]),
    [points]
  );
  const lineEnd = useMemo(
    () => new THREE.Vector3(points[1][0], points[1][1], points[1][2]),
    [points]
  );

  const sphereGeometry = useMemo(
    () => new THREE.SphereGeometry(radius, 32, 32),
    [radius]
  );

  return (
    <group ref={ref} position={position} scale={scale} visible={visible}>
      <mesh geometry={sphereGeometry} position={[stringLength*Math.cos((theta)*Math.PI/180),factor*stringLength*Math.sin((theta)*Math.PI/180),0]}>
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
      </mesh>
      {createLine(lineStart, lineEnd)}
      {hasLabel && 
        <Label ref={labelRef} visible={visible} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} />
      }
    </group>    
  );
});

export default StringBob;
