import React, {useEffect, useRef, forwardRef, useState, useMemo} from 'react';
import Label from './Label';
import * as THREE from 'three';

import './Common.css';

const numVertices = 36 + 1 + 2; /*=== 1 for each angle starting from 0 angle, 1 start point, 1 end point ====*/
//const vertices = new Float32Array(numVertices * 3); // 360 points with 3 coordinates each (x, y, z)    
//let geometry = new THREE.BufferGeometry();

/*=== 2D Arrow ===========================================================*/
/*=== Make arrow Line and arrow Head as 2 different geometries ... =======*/
/*=== ... since on scaling only the line should scale and not the head ===*/
/*========================================================================*/

const Angle_3 = forwardRef((props, ref) => {

  const origin = (props.origin !== undefined) ? props.origin : [0,0,0];
  const fromTheta = (props.fromTheta !== undefined) ? props.fromTheta : 0;
  const toTheta = (props.toTheta !== undefined) ? props.toTheta : 30;
  const radius = (props.radius !== undefined) ? props.radius : 1;
  const radiusOffset = (props.radiusOffset !== undefined) ? props.radiusOffset : 0.2;
  const color = (props.color !== undefined) ? props.color : 'red';  
  const opacity = (props.opacity !== undefined) ? props.opacity : 0.5;  
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const labelRef = (props.visible !== undefined) ? props.labelRef : null;
  const segments = (props.segments !== undefined) ? props.segments : 30;

  let fromAngle = (fromTheta > 360) ? fromTheta % 360 : fromTheta;
  fromAngle = (fromAngle < 0) ? fromAngle+360 : fromAngle;
  let toAngle = (toTheta > 360) ? toTheta % 360 : toTheta;
  toAngle = (toAngle < 0) ? toAngle+360 : toAngle;

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : [radius+radiusOffset, (toAngle-fromAngle)/2];
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const rTheta = (hasLabel) ? [labelRTheta[0],labelRTheta[1],0] : {};

// build geometry synchronously with useMemo
  const geometry = useMemo(() => {
    const vertices = new Float32Array(numVertices * 3);
    let idx = 0;

    // center point
    vertices[idx++] = 0;
    vertices[idx++] = 0;
    vertices[idx++] = 0;

    const angleInc = 10;
    const numPoints = Math.ceil(Math.abs((toTheta - fromTheta))/angleInc)+1;

    // arc points
    for (let i = 0; i < numPoints; i++) {
      const theta = fromTheta + i * angleInc;
      const x = radius * Math.cos(theta*Math.PI/180);
      const y = radius * Math.sin(theta*Math.PI/180);
      vertices[idx++] = x;
      vertices[idx++] = y;
      vertices[idx++] = 0;
    }

    vertices[idx++] = 0;
    vertices[idx++] = 0;
    vertices[idx++] = 0;

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
    geom.setIndex(
      Array.from({ length: segments }, (_, i) => [0, i + 1, i + 2]).flat()
    );

    return geom;
  }, [fromTheta, toTheta, radius, segments, numVertices]);
  
  const transparent = (opacity < 1) ? true : null;

  return (
    <>
        <mesh ref={ref} geometry={geometry} position={origin} visible={visible} >
          <meshBasicMaterial color={color} opacity={opacity} transparent={transparent} /*side={THREE.DoubleSide}*/></meshBasicMaterial>
          {hasLabel && 
            <Label ref={labelRef} visible={visible} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} />
          }
        </mesh>
    </>
  );
});

export default Angle_3;
