import React, { forwardRef, useRef, useEffect } from 'react';
import { Line } from "@react-three/drei";
import Label from './Label';
import * as THREE from 'three';

const SimpleArrowHead = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const length = (props.length !== undefined) ? props.length : 0.3;
  const color = (props.color !== undefined) ? props.color : "lightblue";
  const visible = (props.visible !== undefined) ? props.visible : true;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const angle = (props.angle !== undefined) ? props.angle : 20;  
  const linewidth = (props.lineWidth !== undefined) ? props.lineWidth : 2;  
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : undefined;
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const rTheta = (hasLabel) ? [labelRTheta[0],labelRTheta[1],0] : null;

  const transparent = (opacity < 1) ? true : null;

/*  
  const createLine = (start, end) => {

    return (
      <Line
        points={[
          [start.x, start.y, start.z],
          [end.x, end.y, end.z],
        ]}
        color={color}
        lineWidth={linewidth}
        opacity={opacity}
      />
      )

  };  
*/

const createLine = (start, end) => {
  const lineRef = useRef();

  useEffect(() => {
    if (lineRef.current) {
      const geometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(start.x, start.y, start.z),
        new THREE.Vector3(end.x, end.y, end.z),
      ]);
      lineRef.current.geometry.dispose(); // Clean up old geometry
      lineRef.current.geometry = geometry;
    }
  }, [start, end]);

  return (
    <line ref={lineRef}>
      <bufferGeometry />
      <lineBasicMaterial
        attach="material"
        color={color}
        linewidth={linewidth}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </line>
  );
};


  const angleRad = (angle * Math.PI) / 180;
  const line1End = new THREE.Vector3(-length*Math.cos(angleRad), -length*Math.sin(angleRad), 0);
  const line2End = new THREE.Vector3(-length*Math.cos(angleRad), length*Math.sin(angleRad), 0);

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale} visible={visible}>
      {createLine(new THREE.Vector3(0, 0, 0), line1End)}
      {createLine(new THREE.Vector3(0, 0, 0), line2End)}
      {hasLabel && 
        <Label ref={labelRef} visible={visible} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} />
      }
    </group>    
  );
});

export default SimpleArrowHead;
