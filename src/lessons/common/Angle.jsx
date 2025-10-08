import React, {useEffect, useRef, forwardRef, useState} from 'react';
import Label from './Label';
import * as THREE from 'three';

import './Common.css';

const numVertices = 360 + 2; /*=== 1 for each angle, 1 start point, 1 end point ====*/
//const vertices = new Float32Array(numVertices * 3); // 360 points with 3 coordinates each (x, y, z)    
let geometry = new THREE.BufferGeometry();

/*=== 2D Arrow ===========================================================*/
/*=== Make arrow Line and arrow Head as 2 different geometries ... =======*/
/*=== ... since on scaling only the line should scale and not the head ===*/
/*========================================================================*/

const Angle = forwardRef((props, ref) => {

  const labelRef = useRef();

  // Ref to hold the geometry
  const geometryRef = useRef();  
  const dummyRef = useRef(1);  

  // Make `vertices` local to the component
  const [vertices] = useState(() => new Float32Array(numVertices * 3));

  const origin = (props.origin !== undefined) ? props.origin : [0,0,0];
  const fromTheta = (props.fromTheta !== undefined) ? props.fromTheta : 0;
  const toTheta = (props.toTheta !== undefined) ? props.toTheta : 30;
  const radius = (props.radius !== undefined) ? props.radius : 1;
  const radiusOffset = (props.radiusOffset !== undefined) ? props.radiusOffset : 0.2;
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const color = (props.color !== undefined) ? props.color : 'red';  
  const opacity = (props.opacity !== undefined) ? props.opacity : 0.5;  
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const visible = (props.visible !== undefined) ? props.visible : true;

  let fromAngle = (fromTheta > 360) ? fromTheta % 360 : fromTheta;
  fromAngle = (fromAngle < 360) ? -(-fromAngle % 360) : fromAngle;
  let toAngle = (toTheta > 360) ? toTheta % 360 : toTheta;
  toAngle = (toAngle < 360) ? -(-toAngle % 360) : toAngle;

  useEffect(() => {
    
    // Create new geometry for each instance
    geometry = new THREE.BufferGeometry();

    let idx = 0;

    /*=== First point at center of circle ===*/
    vertices[idx++] = 0;
    vertices[idx++] = 0;
    vertices[idx++] = 0;

    /*=== Construct the circular arc ===*/
    if (toAngle > fromAngle) {
      for (let i = 0; i < (toAngle - fromAngle); i++) {
        vertices[idx++] = radius * Math.cos(i * Math.PI/180);
        vertices[idx++] = radius * Math.sin(i * Math.PI/180);
        vertices[idx++] = 0;
      }  
    } else if (fromAngle > toAngle) {
      for (let i = 0; i > (toAngle - fromAngle); i--) {
        vertices[idx++] = radius * Math.cos(i * Math.PI/180);
        vertices[idx++] = radius * Math.sin(i * Math.PI/180);
        vertices[idx++] = 0;
      }      
    }

    /*=== Last point at center of circle ===*/
    vertices[idx++] = 0;
    vertices[idx++] = 0;
    vertices[idx++] = 0;

    /*=== Place rest of the points back at (0,0,0) ===*/    
    while(idx < numVertices*3) {
      vertices[idx++] = 0;
      vertices[idx++] = 0;
      vertices[idx++] = 0;  
    }

    /*=== Create faces out of the vertices ===*/
    const numIndices = Math.abs(fromAngle-toAngle);
    const indices = new Uint16Array(numIndices*3); // 360 points with 3 coordinates each (x, y, z)    

    /*==========================================================================*/
    /*=== The order of the indices is very important in face creation ==========*/
    /*=== If the order is not right, the normal will point the other way ... ===*/
    /*=== ... and the face will only be visible when the scene is turned =======*/
    /*==========================================================================*/
    idx = 0;
    if (toAngle > fromAngle) {
      for (let i = 0; i < numIndices; i++) {
        indices[idx++] = 0;
        indices[idx++] = i+1;
        indices[idx++] = i+2;
      }      
    } else {
      /*=== Different order for the other face ===*/
      for (let i = 0; i < numIndices; i++) {
        indices[idx++] = 0;
        indices[idx++] = i+2;
        indices[idx++] = i+1;
      }      
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    geometry.computeVertexNormals();

    // Assign the new geometry to the ref
    geometryRef.current = geometry;

    dummyRef.current++;

    // Clean up when the component is unmounted
    return () => {
      geometry.dispose(); // Clean up geometry when the component is unmounted
    };
  }, [fromTheta, toTheta, radius, vertices]);

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : [radius+radiusOffset, (toAngle-fromAngle)/2];
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const rTheta = (hasLabel) ? [labelRTheta[0],labelRTheta[1],0] : {};
  
  const transparent = (opacity < 1) ? true : null;

  return (
    <>
      <mesh ref={ref} geometry={geometryRef.current} position={origin} rotation-z={fromAngle*Math.PI/180} scale-x={scale} scale-y={scale} visible={visible} dummyRef={dummyRef.current}>
        <meshBasicMaterial color={color} opacity={opacity} transparent={transparent} /*side={THREE.DoubleSide}*/></meshBasicMaterial>
        {hasLabel && 
          <Label ref={labelRef} visible={visible} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} />
        }
      </mesh>
    </>
  );
});

export default Angle;
