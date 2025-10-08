import React, {useEffect, useRef, useState, forwardRef, useImperativeHandle} from 'react';
import * as THREE from 'three';
import { Extrude } from '@react-three/drei';

import './Common.css';

/*=== 2D Arrow ===========================================================*/
/*=== Make arrow Line and arrow Head as 2 different geometries ... =======*/
/*=== ... since on scaling only the line should scale and not the head ===*/
/*========================================================================*/

const ShapePolygon = forwardRef((props,ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const points = (props.points !== undefined) ? props.points : [[0,0,0],[1,0,0]];
  let scale = (props.scale !== undefined) ? props.scale : 1;
  const color = (props.color !== undefined) ? props.color : 'red';  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const extrude = (props.extrude !== undefined) ? props.extrude : false;
  const depth = (props.depth !== undefined) ? props.depth : 0.2;
  const dummyNo = (props.dummyNo !== undefined) ? props.dummyNo : 1;

  // Ref to hold the geometry
  const geometryRef = useRef();  
  const shapeRef = useRef(); // Add this

  useEffect(() => {

    const shape = new THREE.Shape();
    shape.moveTo(points[0][0],points[0][1]);
    for (const elem of points) {
      shape.lineTo(elem[0], elem[1]);
    }
      
    const geometry = new THREE.ShapeGeometry(shape);
  
    geometryRef.current = geometry;
    shapeRef.current = shape;

    // Clean up when the component is unmounted
    return () => {
      geometry.dispose(); // Clean up geometry when the component is unmounted
    };

  }, [points, dummyNo]);

  // Extrusion settings (depth defines the thickness)
  const extrudeSettings = {
    depth: depth, // thickness of the wedge
    bevelEnabled: false, // no bevel for a simple wedge
  };

  const transparent = (opacity < 1) ? true : null;

  return (
    <>
      <mesh ref={ref} geometry={geometryRef.current} position={position} scale-x={scale} scale-y={scale} visible={visible} >
        {extrude ?
          <Extrude args={[shapeRef.current, extrudeSettings]}>        
            <meshBasicMaterial color={color} opacity={opacity} transparent={transparent} side={THREE.DoubleSide} ></meshBasicMaterial>
          </Extrude>
          :
          <meshBasicMaterial color={color} opacity={opacity} transparent={transparent} side={THREE.DoubleSide} ></meshBasicMaterial>
        }
      </mesh>
    </>
  );
  
});


export default ShapePolygon;
