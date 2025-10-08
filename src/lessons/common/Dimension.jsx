import React, {useState, useRef, forwardRef } from 'react';
import Label from './Label';
import * as THREE from 'three';
import {useSpring, animated, config } from '@react-spring/three';

import './Common.css';

/*=== 2D Arrow ===========================================================*/
/*=== Make arrow Line and arrow Head as 2 different geometries ... =======*/
/*=== ... since on scaling only the line should scale and not the head ===*/
/*========================================================================*/

const Dimension = forwardRef((props,ref) => {

  const [arrowLineHovered, setArrowLineHovered] = useState(false);    

  const origin = (props.origin !== undefined) ? props.origin : [0,0,0];
  const length = (props.length !== undefined) ? props.length : 0.5;
  const theta = (props.theta !== undefined) ? props.theta : 0;
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const color = (props.color !== undefined) ? props.color : 'red';  
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;

  const lineRef = useRef();
  const rightHeadRef = useRef();
  const leftHeadRef = useRef();

  const arrowHeadLength = 0.2;
  const arrowHeadAngle = 30;
  const arrowHeadHeight = arrowHeadLength * Math.tan(arrowHeadAngle*Math.PI/180);
  const arrowLineThickness = 0.04;

  /*=== Arrow Line ===*/
  const pointsLine = [
    [0,0,0],
    [0,arrowLineThickness,0],
    [length-arrowHeadLength,arrowLineThickness,0],
    [length-arrowHeadLength,-arrowLineThickness,0],
    [-length+arrowHeadLength,-arrowLineThickness,0],
    [-length+arrowHeadLength,arrowLineThickness,0],
    [0,arrowLineThickness,0],
    [0,0,0],
  ];

  /*=== Arrow Head (Right) ===*/
  const pointsRightHead = [
    [0,0,0],
    [0,arrowHeadHeight,0],
    [arrowHeadLength,0,0],
    [0,-arrowHeadHeight,0],
    [0,0,0],
  ];

  /*=== Arrow Head (Left) ===*/
  const pointsLeftHead = [
    [0,0,0],
    [0,arrowHeadHeight,0],
    [-arrowHeadLength,0,0],
    [0,-arrowHeadHeight,0],
    [0,0,0],
  ];

  const shape = new THREE.Shape();
  shape.moveTo(pointsLine[0][0],pointsLine[0][1]);
  for (const elem of pointsLine) {
    shape.lineTo(elem[0], elem[1]);
  }

  const shapeRightHead = new THREE.Shape();
  for (const elem of pointsRightHead) {
    shapeRightHead.lineTo(elem[0], elem[1]);
  }
  const positionRightHead = [length*scale-arrowHeadLength,0,0];

  const shapeLeftHead = new THREE.Shape();
  for (const elem of pointsLeftHead) {
    shapeLeftHead.lineTo(elem[0], elem[1]);
  }
  const positionLeftHead = [-length*scale+arrowHeadLength,0,0];

  const geometry = new THREE.ShapeGeometry(shape);
  const geometryRightHead = new THREE.ShapeGeometry(shapeRightHead);
  const geometryLeftHead = new THREE.ShapeGeometry(shapeLeftHead);

  /*=== The scaling of the line has to be done carefully ========================= */
  /*=== When scaled, it mutiplies the original line length by the scale ===========*/
  /*=== But the original line length is already shortened by arrowHeadLength ======*/
  /*=== So when scaled, the shortened length is scaled, this has to be adjusted ===*/
  //const scale2 = ((scale*length - arrowHeadLength)/(scale*length - scale*arrowHeadLength)) * scale;  
  const scale2 = (scale*(2*(length-arrowHeadLength) + 2*arrowHeadLength) - 2*arrowHeadLength)/(2*(length-arrowHeadLength));  

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : [0.3,90];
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
      <group ref={ref} position={origin} rotation-z={theta*Math.PI/180} visible={visible}>
        <animated.mesh ref={lineRef} geometry={geometry} scale-x={scale2} scale-y={scaleY}
          onPointerOver={() => setArrowLineHovered(true)}
          onPointerOut={() => setArrowLineHovered(false)}
        >
          <meshBasicMaterial color={matColor} opacity={opacity} transparent={transparent}></meshBasicMaterial>
          {hasLabel && 
            <Label  ref={labelRef} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} visible={visible}/>
          }
        </animated.mesh>
        <mesh ref={rightHeadRef} geometry={geometryRightHead} position={positionRightHead} >
          <meshBasicMaterial color={color} opacity={opacity} transparent={transparent}></meshBasicMaterial >
        </mesh>
        <mesh ref={leftHeadRef} geometry={geometryLeftHead} position={positionLeftHead}>
          <meshBasicMaterial color={color} opacity={opacity} transparent={transparent}></meshBasicMaterial>
        </mesh>
      </group>
    </>
  );
});

export default Dimension;
