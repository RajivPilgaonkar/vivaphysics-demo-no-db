import React, { forwardRef, useRef, useMemo } from 'react';
import { Line } from "@react-three/drei";
import Label from './Label';
import * as THREE from 'three';
import Box from './Box';

const Pulley = forwardRef((props, ref) => {

  const labelRef = useRef();
  const pulleySupportRef = useRef();
  const pulleySupport2Ref = useRef();

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const radius = (props.radius !== undefined) ? props.radius : 1;
  const ringWidth = (props.ringWidth !== undefined) ? props.ringWidth : 0.1;
  const stringLength = (props.stringLength !== undefined) ? props.stringLength : 0;
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const color = (props.color !== undefined) ? props.color : "#d6d6c2";
  const stringColor = (props.stringColor !== undefined) ? props.stringColor : "#ffbf00";
  const visible = (props.visible !== undefined) ? props.visible : true;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const linewidth = (props.lineWidth !== undefined) ? props.lineWidth : 2;  
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const supportVisible = (props.supportVisible !== undefined) ? props.supportVisible : true;  
  const stringVisible = (props.stringVisible !== undefined) ? props.stringVisible : true;  
  const points = (props.points !== undefined) ? props.points : [[[-radius,0,0],[radius,0,0]],[[-radius,-stringLength/2,0],[radius,-stringLength/2,0]]]
  const curveVisible = (props.curveVisible !== undefined) ? props.curveVisible : false;  
  const fromAngle = (props.fromAngle !== undefined) ? props.fromAngle : 0;  
  const toAngle = (props.toAngle !== undefined) ? props.toAngle : 180;  

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : undefined;
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const rTheta = (hasLabel) ? [labelRTheta[0],labelRTheta[1],0] : {};

  const transparent = (opacity < 1) ? true : null;

  const segments = 90;  

  // Function to create a line
  const createCurve = () => {

    const pts = [];
    for (let i = 0; i <= segments; i++) {
      //const angle = (Math.PI * i) / segments; // Angles from 0 to π (top half)
      const angle = fromAngle*Math.PI/180 + ((toAngle-fromAngle)*Math.PI/180 * i) / segments; // Angles from 0 to π (top half)
      pts.push([radius * Math.cos(angle), radius * Math.sin(angle), 0]);
    }

    return (
      <Line
        points={pts}
        color={stringColor}
        lineWidth={linewidth}
        opacity={opacity}
        visible={curveVisible}
      />
      )

  };  

  // Function to create a line
  const createLine = (start, end) => {

    return (
      <Line
        points={[
          [start.x, start.y, start.z],
          [end.x, end.y, end.z],
        ]}
        color={stringColor}
        lineWidth={linewidth}
        opacity={opacity}
        visible={stringVisible}
      />
      )

  };  

  const line1Start = useMemo(
    () => new THREE.Vector3(points[0][0][0], points[0][0][1], points[0][0][2]),
    [points]
  );
  const line2Start = useMemo(
    () => new THREE.Vector3(points[0][1][0], points[0][1][1], points[0][1][2]),
    [points]
  );
  const line1End = useMemo(
    () => new THREE.Vector3(points[1][0][0], points[1][0][1], points[1][0][2]),
    [points]
  );
  const line2End = useMemo(
    () => new THREE.Vector3(points[1][1][0], points[1][1][1], points[1][1][2]),
    [points]
  );  

  const circleGeometry = useMemo(
    () => new THREE.CircleGeometry(radius - ringWidth, 32),
    [radius, ringWidth]
  );
  const torusGeometry = useMemo(
    () => new THREE.TorusGeometry(radius - ringWidth / 2, 0.05, 32, 100),
    [radius, ringWidth]
  );
  const smallCircleGeometry = useMemo(() => new THREE.CircleGeometry(0.1, 32), []);


  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale} visible={visible}>
      <mesh geometry={circleGeometry}>
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
      </mesh>
      <mesh geometry={torusGeometry}>
        <meshStandardMaterial color="gray" />
      </mesh>      
      <mesh position={[0,0,0.01]} geometry={smallCircleGeometry}>
        <meshStandardMaterial color="gray" />
      </mesh>
      {createLine(line1Start, line1End)}
      {createLine(line2Start, line2End)}
      <Box ref={pulleySupportRef} visible={supportVisible} position={[0,1.25,0]} size={[0.1,0.8,0.1]} color={"#99994d"}  ></Box>
      <Box ref={pulleySupport2Ref} visible={supportVisible} position={[0,1.65,0]} size={[2,0.2,0.4]} color={"#99994d"}  ></Box>
      {hasLabel && 
        <Label ref={labelRef} visible={visible} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} />
      }
      {createCurve()}
    </group>    
  );
});

export default Pulley;
