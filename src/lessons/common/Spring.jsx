import React, {useEffect, useRef, forwardRef} from 'react';
import Label from './Label';
import * as THREE from 'three';

import './Common.css';

const SpringZigZag = forwardRef((props,ref) => {

  const origin = (props.origin !== undefined) ? props.origin : [0,0,0];
  const length = (props.length !== undefined) ? props.length : 1;
  const theta = (props.theta !== undefined) ? props.theta : 1;
  const color = (props.color !== undefined) ? props.color : 'red';  
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;
  const springGeometryRef = (props.springGeometryRef !== undefined) ? props.springGeometryRef : null;
  const springThickess = (props.springThickess !== undefined) ? props.springThickess : 0.03;
  const springHeight = (props.springHeight !== undefined) ? props.springHeight : 0.2;
  const numZigzags = (props.numZigzags !== undefined) ? props.numZigzags : 3;
  const springEndsLength = (props.springEndsLength !== undefined) ? props.springEndsLength : 0.1;

  useEffect(() => {

    const delta_x = (length - 2*springEndsLength)/(numZigzags*4);

    /*=== Arrow Line ===*/
    let pointsLine = [
      new THREE.Vector3(0,0,0),
      new THREE.Vector3(springEndsLength,0,0),
    ];

    const delta_y = [springHeight,0,-springHeight,0];

    let x_coord = springEndsLength;
    for (let i=0; i<numZigzags; i++) {
      for (let j=0; j<4; j++) {
        x_coord += delta_x;
        pointsLine.push(new THREE.Vector3(x_coord, delta_y[j], 0));
      }
    }

    pointsLine.push(new THREE.Vector3(length,0,0));

    const curve = new THREE.CatmullRomCurve3(pointsLine);
    const geometry = new THREE.TubeGeometry(curve, 100, springThickess, 8, false);
    if (springGeometryRef.current) {
      springGeometryRef.current.geometry.dispose();
      springGeometryRef.current.geometry = geometry;
    }    
      
    // Clean up when the component is unmounted
    return () => {
      if (springGeometryRef.current && springGeometryRef.current.geometry !== undefined) {
        springGeometryRef.current.geometry.dispose(); // Clean up geometry when the component is unmounted
      }
    };

  }, []);

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : undefined;
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const rTheta = (hasLabel) ? [labelRTheta[0],labelRTheta[1],0] : {};
  
  const transparent = (opacity < 1) ? true : null;

  return (
    <>
      <group ref={ref} position={origin} visible={visible} rotation={[0,0,theta*Math.PI/180]} >
        <mesh ref={springGeometryRef}>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
          {hasLabel && 
            <Label visible={visible} ref={labelRef} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} />
          }
        </mesh>        
        <mesh position={[0,0,0]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshBasicMaterial color={"red"} opacity={opacity} transparent={transparent}/>
        </mesh>        
        <mesh position={[length,0,0]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshBasicMaterial color={"red"} opacity={opacity} transparent={transparent}/>
        </mesh>        
      </group>
    </>
  );
});

export default SpringZigZag;
