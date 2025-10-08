import React, {useState, useEffect, useRef, useMemo, Suspense, startTransition} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame  } from '@react-three/fiber'
import {useControls,button,levaStore,folder } from 'leva';
import {MathJaxContext, MathJax} from 'better-react-mathjax'
import {setRefVisibility, scaleArrow2D, arrowVectorDisplay, tensionVectorRotate, setPulleyStringLength, positionBlockOnIncline, getBlockPointsOnIncline, updateAngle, angleDisplay, angleBetweenPoints2D, ballDisplay, arrow3DVectorDisplay, dimensionDisplay, dotDisplay, cylinderDisplay} from '../../common/Utilities';
import Caption from '../../common/Caption';
import ShapePolygon from '../../common/ShapePolygon';
import Cylinder from '../../common/Cylinder';

/*=== set for positioning ===*/
let startPosition = new THREE.Vector3(-4.5, -1, 0);
let v_side = 4;

/*==================================================================*/
const getSquarePoints = () => {

  const squarePoints = [[v_side/2,v_side/2,0],[-v_side/2,v_side/2,0],[-v_side/2,-v_side/2,0],[v_side/2,-v_side/2,0],[v_side/2,v_side/2,0]];
  
  let points = [];
  for (let idx=0; idx<squarePoints.length; idx++) {
    points.push(squarePoints[idx]);
  }

  return points;
}

/*==================================================================*/
const getQuadPoints = (type) => {

  let quadPoints = [[v_side/2,0,0],[v_side/2,v_side/2,0],[-v_side/2,v_side/2,0],[-v_side/2,0,0],[v_side/2,0,0]];
  if (type===2) {
    quadPoints = [[0,v_side/2,0],[-v_side/2,v_side/2,0],[-v_side/2,-v_side/2,0],[0,-v_side/2,0],[0,v_side/2,0]];
  }
  
  let points = [];
  for (let idx=0; idx<quadPoints.length; idx++) {
    points.push(quadPoints[idx]);
  }

  return points;
}

/*==================================================================*/


/*=== variables ===*/
let v_captionVisible = false;
let v_theta = 0;
let v_scenarioIndex = 1;
let v_radius = 3;
let v_timeTaken = 6;
let v_omega = 2*Math.PI/v_timeTaken;
let v_time = 0;
let v_points = getSquarePoints();
let v_points2 = getQuadPoints(1);
let v_points3 = getQuadPoints(2);
let v_dummyNo = 1;
let v_shadingVisible = false;

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            I_Z &= I_X + I_Y \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [5,2.5,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            I_X &= I_Y \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [5,2.5,0.03]
  },

]

function Lesson (props) {

  const [captionVisible, setCaptionVisible] = useState(false);  
  const [captionIdx, setCaptionIdx] = useState(1);  
  const [scenarioIdx, setScenarioIdx] = useState(1);  
  const [dummyNo, setDummyNo] = useState(1);  

  const captionRef = useRef();
  const square1Ref = useRef();
  const square2Ref = useRef();
  const quad1Ref = useRef();
  const quad2Ref = useRef();
  const axisRef = useRef();
  const axisXRef = useRef();
  const axisYRef = useRef();
  const axisLabelRef = useRef();
  const axisXLabelRef = useRef();
  const axisYLabelRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));
  
  useControls({
    "params": folder({  
      "1-theta": {value: v_theta, min: 0, max: 45, step: 0.01, onChange: (value) => onThetaChange(value), label: "theta"},
      "2-scenario": {
        value: 1, options: [1,2], onChange: (value) => onScenarioIdxChange(value), label: "scenario"},      
      "3-caption index": {
        value: 1, options: [1,2], onChange: (value) => onCaptionsIdxChange(value), render: () => props.mode === 1, label: "caption index"},      
    }),
    "show/hide": folder({  
      "4-caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1, label: "caption"},
      "5-shading": {value: v_shadingVisible, onChange: (value) => onShadingVisibleChange(value), label: "shading"},
    }),
    "animations": folder({  
      "move": button(() => {moveBall()}),    
    })
  });

  // leva -- scenes
  const sceneConfig = (props.mode === 1) ? 
  { 
    //"scene_1": button(() => {scene1()}),
  } :
  {
  }

  const {} = useControls('scenes',sceneConfig)

  // Initialize
  useEffect (() => {
        
    initializeParams();

    if (props.mode === 1) {
      scene1();
    } else {
      scenePractice();
    }

    return () => {
      levaStore.dispose(); // Clears all controls
    };    
    
  },[props.lessonPath])

  /*=== Animation in every frame ===*/
  useFrame ((state,delta) => {

    const squareAnimate = (square1Ref.currentTime<=v_timeTaken) ? true : false;
    if (!squareAnimate) {square1Ref.animate = false}
    if (squareAnimate) {square1Ref.currentTime += delta} 
    if (square1Ref.current && squareAnimate && square1Ref.animate) {
      v_time = Math.min(square1Ref.currentTime,v_timeTaken);
      setPositionsOfRelated();
    }

  },[]);  

  /*==================================================================*/
  const initializeParams = () => {
    v_captionVisible = false;
    v_theta = 0;
    v_scenarioIndex = 1;
    v_radius = 3;
    v_timeTaken = 6;
    v_omega = 2*Math.PI/v_timeTaken;
    v_time = 0;
    v_dummyNo = 1;
    v_shadingVisible = false;
  }

  /*==================================================================*/
  const scene1 = () => {

    initializeParams();    

    v_points = getSquarePoints(1);  
    v_points2 = getQuadPoints(1);  
    v_points3 = getQuadPoints(2);  

    /*=== position ===*/

    /*=== animation params ===*/

    /*=== position ===*/

    /*=== animation params ===*/

    /*=== show/hide ===*/

    /*=== visible ===*/
    setRefVisibility([],true);
    setRefVisibility([],false);
    setCaptionIdx(1);
    setCaptionVisible(false);
    v_dummyNo = v_dummyNo+1;
    setDummyNo(v_dummyNo);
    /*=== This has to be handled differently due to its attached label ===*/

    setPositionsOfRelated ();
    
  }


  /*==================================================================*/
  const scenePractice = () => {

    scene1();
    
  }

  /*==================================================================*/
  const onThetaChange = (value) => {
    v_theta = value;

    axisXRef.current.rotation.z = (-90+v_theta)*Math.PI/180;
    axisYRef.current.rotation.z = (v_theta)*Math.PI/180;

    if (quad1Ref.current && quad1Ref.current.geometry.attributes.position) {
      quad1Ref.current.geometry.attributes.position.array[1] = (v_side/2)*Math.tan(v_theta*Math.PI/180);
      quad1Ref.current.geometry.attributes.position.array[4] = -(v_side/2)*Math.tan(v_theta*Math.PI/180);
      quad1Ref.current.geometry.getAttribute("position").needsUpdate = true;    
    }

    if (quad2Ref.current && quad2Ref.current.geometry.attributes.position) {
      quad2Ref.current.geometry.attributes.position.array[0] = -(v_side/2)*Math.tan(v_theta*Math.PI/180);
      quad2Ref.current.geometry.attributes.position.array[3] = (v_side/2)*Math.tan(v_theta*Math.PI/180);
      quad2Ref.current.geometry.getAttribute("position").needsUpdate = true;    
    }

    setPositionsOfRelated();    
  }

  /*==================================================================*/
  const onScenarioIdxChange = (value) => {

    v_scenarioIndex = value;

    square2Ref.current.visible = false;

    cylinderDisplay(axisRef, axisLabelRef, false);
    cylinderDisplay(axisXRef, axisXLabelRef, false);
    cylinderDisplay(axisYRef, axisYLabelRef, false);

    if (v_scenarioIndex === 1) { 
      cylinderDisplay(axisRef, axisLabelRef, true);
    } else if (v_scenarioIndex === 2) { 
      square2Ref.current.visible = true;
      cylinderDisplay(axisXRef, axisXLabelRef, true);
      cylinderDisplay(axisYRef, axisYLabelRef, true);
    } 
    quad1Ref.current.visible = (v_shadingVisible && v_scenarioIndex === 2);
    quad2Ref.current.visible = (v_shadingVisible && v_scenarioIndex === 2);

    setPositionsOfRelated();
    
  }

  /*==================================================================*/
  const onCaptionsIdxChange = (value) => {
    setCaptionIdx(value);
  }

  /*==================================================================*/
  const moveBall = () => {        
    square1Ref.animate = true;
    square1Ref.currentTime = 0;    

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onCaptionVisibleChange = (value) => {
    v_captionVisible = value;
    if (captionRef.current) {
      captionRef.current.visible = value;
    }
    setCaptionVisible(value);
  }

  /*==================================================================*/
  const onShadingVisibleChange = (value) => {
    v_shadingVisible = value;

    quad1Ref.current.visible = (v_shadingVisible && v_scenarioIndex === 2);
    quad2Ref.current.visible = (v_shadingVisible && v_scenarioIndex === 2);

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const setPositionsOfRelated = () => {

    const theta = v_omega*v_time*180/Math.PI;

    if (v_scenarioIndex === 1) {
      square1Ref.current.rotation.x = 0;      
      square1Ref.current.rotation.y = 0;      
      square1Ref.current.rotation.z = theta*Math.PI/180;      
    } else if (v_scenarioIndex === 2) {
      const axis1 = new THREE.Vector3(Math.cos(v_theta*Math.PI/180), Math.sin(v_theta*Math.PI/180), 0).normalize();      
      square1Ref.current.setRotationFromAxisAngle(axis1, theta*Math.PI/180);      
      quad1Ref.current.setRotationFromAxisAngle(axis1, theta*Math.PI/180);      

      const axis2 = new THREE.Vector3(Math.cos((90+v_theta)*Math.PI/180), Math.sin((90+v_theta)*Math.PI/180), 0).normalize();      
      square2Ref.current.setRotationFromAxisAngle(axis2, theta*Math.PI/180);      
      quad2Ref.current.setRotationFromAxisAngle(axis2, theta*Math.PI/180);      

    } 

    /*=== position ===*/
    
    /*=== 2 is the length being set initially ===*/

  }

  return (
    <>

      <Caption
        ref={captionRef}
        position={captionsArray[captionIdx-1].captionPosition}
        minWidth={captionsArray[captionIdx-1].captionWidth}
        center={false}
        headerDiv={null}
        style={{visibility: (captionVisible) ? 'visible' : 'hidden'}}
        labelDiv={captionsArray[captionIdx-1].caption}
      />

      <ShapePolygon ref={square1Ref} points={v_points} position={[startPosition.x, startPosition.y, startPosition.z]} color={'#70db70'} opacity={1} visible={true} extrude={false} depth={0.01} dummyNo={v_dummyNo}></ShapePolygon>      
      <ShapePolygon ref={square2Ref} points={v_points} position={[startPosition.x+7, startPosition.y, startPosition.z+0.01]} color={'#70db70'} opacity={1} visible={true} extrude={false} depth={0.01} dummyNo={v_dummyNo}></ShapePolygon>      

      <ShapePolygon ref={quad1Ref} points={v_points2} position={[startPosition.x, startPosition.y, startPosition.z+0.01]} color={'red'} opacity={0.2} visible={true} extrude={false} depth={0.01} dummyNo={v_dummyNo}></ShapePolygon>      
      <ShapePolygon ref={quad2Ref} points={v_points3} position={[startPosition.x+7, startPosition.y, startPosition.z+0.02]} color={'red'} opacity={0.2} visible={true} extrude={false} depth={0.01} dummyNo={v_dummyNo}></ShapePolygon>      

      <Cylinder ref={axisRef} labelRef={axisLabelRef} visible={true} position={[startPosition.x,startPosition.y,startPosition.z]} scale={[1,1,1]} color={'red'} radius={0.05} height={2*v_radius+1} opacity={1} rotation={[Math.PI/2,0,0]} hasLabel={true} labelRTheta={[1.5,90,0]} labelDiv={<div>Z</div>}></Cylinder>
      <Cylinder ref={axisXRef} labelRef={axisXLabelRef} visible={false} position={[startPosition.x,startPosition.y,startPosition.z]} scale={[1,1,1]} color={'red'} radius={0.05} height={2*v_radius+1} opacity={1} rotation={[0,0,0]} hasLabel={true} labelRTheta={[0.2,0,0]} labelDiv={<div>X</div>}></Cylinder>
      <Cylinder ref={axisYRef} labelRef={axisYLabelRef} visible={false} position={[startPosition.x+7,startPosition.y,startPosition.z]} scale={[1,1,1]} color={'red'} radius={0.05} height={2*v_radius+1} opacity={1} rotation={[0,0,0]} hasLabel={true} labelRTheta={[0.2,0,0]} labelDiv={<div>Y</div>}></Cylinder>

    </>

  );
};

export default Lesson;