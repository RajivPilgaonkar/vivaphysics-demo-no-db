import React, {useEffect, useRef, forwardRef} from 'react';
import * as THREE from 'three';

import './Common.css';

const numVertices = 5; /*=== 1 for each angle, 1 start point, 1 end point ====*/

/*=== 2D Arrow ===========================================================*/
/*=== Make arrow Line and arrow Head as 2 different geometries ... =======*/
/*=== ... since on scaling only the line should scale and not the head ===*/
/*========================================================================*/

const VectorAddition = forwardRef((props, ref) => {

  const vertices = useRef(new Float32Array(numVertices * 3)); // 360 points with 3 coordinates each (x, y, z)    
  const geometry = useRef(new THREE.BufferGeometry());
  
  const origin = (props.origin !== undefined) ? props.origin : [0,0,-0.01];
  const vector1 = (props.vector1 !== undefined) ? props.vector1 : new THREE.Vector3(1,0,0);
  const vector2 = (props.vector2 !== undefined) ? props.vector2 : new THREE.Vector3(0,1,0);
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const color = (props.color !== undefined) ? props.color : 'yellow';  
  const opacity = (props.opacity !== undefined) ? props.opacity : 0.2;  
  const visible = (props.visible !== undefined) ? props.visible : true;  

  //const vec = THREE.addVectors(vector1, vector2);
  const vec = new THREE.Vector3().addVectors(vector1, vector2);

  useEffect(() => {
    
    let idx = 0;

    /*=== First point ===*/
    vertices.current[idx++] = 0;
    vertices.current[idx++] = 0;
    vertices.current[idx++] = 0;

    /*=== Second point ===*/
    vertices.current[idx++] = vector1.x;
    vertices.current[idx++] = vector1.y;
    vertices.current[idx++] = vector1.z;
    
    /*=== Third point ===*/
    vertices.current[idx++] = vec.x;
    vertices.current[idx++] = vec.y;
    vertices.current[idx++] = vec.z;

    /*=== Fourth point ===*/
    vertices.current[idx++] = vector2.x;
    vertices.current[idx++] = vector2.y;
    vertices.current[idx++] = vector2.z;

    /*=== Loop back ===*/
    vertices.current[idx++] = 0;
    vertices.current[idx++] = 0;
    vertices.current[idx++] = 0;

    /*=== Create faces out of the vertices ===*/
    const numIndices = 2;
    const indices = new Uint16Array(numIndices*3); // 360 points with 3 coordinates each (x, y, z)    

    /*==========================================================================*/
    /*=== The order of the indices is very important in face creation ==========*/
    /*=== If the order is not right, the normal will point the other way ... ===*/
    /*=== ... and the face will only be visible when the scene is turned =======*/
    /*==========================================================================*/
    idx = 0;
    for (let i = 0; i < numIndices; i++) {
      indices[idx++] = 0;
      indices[idx++] = i+1;
      indices[idx++] = i+2;
    } 

    geometry.current.setAttribute('position', new THREE.BufferAttribute(vertices.current, 3));
    geometry.current.setIndex(new THREE.BufferAttribute(indices, 1));
    geometry.current.computeVertexNormals();

    // Clean up when the component is unmounted
    return () => {
      geometry.current.dispose(); // Clean up geometry when the component is unmounted
    };
  }, []);
  
  const transparent = (opacity < 1) ? true : null;

  return (
    <>
      <mesh ref={ref} geometry={geometry.current} position={origin} scale-x={scale} scale-y={scale} visible={visible}>
        <meshBasicMaterial color={color} opacity={opacity} transparent={transparent} side={THREE.DoubleSide} depthWrite={false}></meshBasicMaterial>
      </mesh>
    </>
  );
});

export default VectorAddition;
