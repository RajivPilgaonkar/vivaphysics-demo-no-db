import React, {useEffect, useRef, useState, forwardRef, useImperativeHandle} from 'react';
import Label from './Label';
import * as THREE from 'three';
import {useSpring, animated, config } from '@react-spring/three';

import './Common.css';

/*=== 2D Arrow ===========================================================*/
/*=== Make arrow Line and arrow Head as 2 different geometries ... =======*/
/*=== ... since on scaling only the line should scale and not the head ===*/
/*========================================================================*/

const Arrow_2D = forwardRef((props,ref) => {

  const [arrowLineHovered, setArrowLineHovered] = useState(false);    
  const [dummyCount, setDummyCount] = useState(0);    

  // Ref to hold the geometry
  const geometryRef = useRef();  
  const geometryHeadRef = useRef();  

  const origin = (props.origin !== undefined) ? props.origin : [0,0,0];
  const length = (props.length !== undefined) ? props.length : 1;
  let theta = (props.theta !== undefined) ? props.theta : 0;
  let scale = (props.scale !== undefined) ? props.scale : 1;
  const color = (props.color !== undefined) ? props.color : 'red';  
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;

  const arrowHeadLength = 0.2;
  const arrowHeadAngle = 30;
  const arrowHeadHeight = arrowHeadLength * Math.tan(arrowHeadAngle*Math.PI/180);
  const arrowLineThickness = 0.04;

  useEffect(() => {

    /*=== Arrow Line ===*/
    const pointsLine = [
      [0,0,0],
      [0,arrowLineThickness,0],
      [length-arrowHeadLength,arrowLineThickness,0],
      [length-arrowHeadLength,-arrowLineThickness,0],
      [0,-arrowLineThickness,0],
      [0,0,0],
    ];

    /*=== Arrow Head ===*/
    const pointsHead = [
      [0,0,0],
      [0,arrowHeadHeight,0],
      [arrowHeadLength,0,0],
      [0,-arrowHeadHeight,0],
      [0,0,0],
    ];

    const shape = new THREE.Shape();
    shape.moveTo(pointsLine[0][0],pointsLine[0][1]);
    for (const elem of pointsLine) {
      shape.lineTo(elem[0], elem[1]);
    }
  
    const shapeHead = new THREE.Shape();
    for (const elem of pointsHead) {
      shapeHead.lineTo(elem[0], elem[1]);
    }

    const geometry = new THREE.ShapeGeometry(shape);
    const geometryHead = new THREE.ShapeGeometry(shapeHead);

    geometryRef.current = geometry;
    geometryHeadRef.current  = geometryHead;
      
    // To make the vectors visible on refresh
    setDummyCount(dummyCount+1);

    // Clean up when the component is unmounted
    return () => {
      geometry.dispose(); // Clean up geometry when the component is unmounted
      geometryHead.dispose(); // Clean up geometry when the component is unmounted
    };

  }, []);

  if (scale < 0) {
    scale = Math.abs(scale);
    theta += 180;
  }

  /*=== The scaling of the line has to be done carefully ========================= */
  /*=== When scaled, it mutiplies the original line length by the scale ===========*/
  /*=== But the original line length is already shortened by arrowHeadLength ======*/
  /*=== So when scaled, the shortened length is scaled, this has to be adjusted ===*/
  const scale2 = ((scale*length - arrowHeadLength)/(scale*length - scale*arrowHeadLength)) * scale;  

  const positionHead = [scale2*(length-arrowHeadLength),0,0];

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : undefined;
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const rTheta = (hasLabel) ? [labelRTheta[0],labelRTheta[1],0] : {};
  
  const transparent = (opacity < 1) ? true : null;

  const {scaleY} = useSpring({
    scaleY: arrowLineHovered ? 3 : 1,
    config: config.molasses,
  });
  
  const matColor = (arrowLineHovered ? "yellow" : color);

  return (
    <>
      <group ref={ref} position={origin} rotation-z={theta*Math.PI/180} visible={visible} dummyCount={dummyCount}>
        {scale !== 0 && (scale*scale2 > 0) &&
          <>
            <animated.mesh geometry={geometryRef.current} scale-x={scale2} scale-y={scaleY} visible={visible}
              onPointerOver={() => setArrowLineHovered(true)}
              onPointerOut={() => setArrowLineHovered(false)}
            >
              <meshBasicMaterial color={matColor} side={THREE.DoubleSide} opacity={opacity} transparent={transparent}></meshBasicMaterial>
            </animated.mesh>
            <mesh geometry={geometryHeadRef.current} position={positionHead} scale-x={(scale2 > 0) ? 1 : -1} visible={visible} >
              <meshBasicMaterial color={color} side={THREE.DoubleSide} opacity={opacity} transparent={transparent}></meshBasicMaterial>
              {hasLabel && 
                <Label visible={visible} ref={labelRef} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} />
              }
            </mesh>
          </>
        }
      </group>
    </>
  );
});

export default Arrow_2D;
