import React, {useState, useEffect, useRef, Suspense} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber'
import {useControls,button } from 'leva';
import {getFlightTimeHeight, getPosAtTime, getFlightRangeHeight} from './common/UtilityFunctions'
import {MathJaxContext, MathJax} from 'better-react-mathjax'
import {setRefVisibility} from '../../common/Utilities';
import BoxFloor from '../../common/BoxFloor';
import Ball from '../../common/Ball';
import Arrow2D from '../../common/Arrow2D';
import TrackParabolicLines from '../../common/TrackParabolicLines';
import Caption from '../../common/Caption';
import LineDashed from '../../common/LineDashed';
import Angle from '../../common/Angle';
import VectorAddition from '../../common/VectorAddition';

/*=== set for positioning ===*/
const floorLevel = -3;
const floorThickness = 0.5;
let ballScale = 0.3;

/*=== constants ===*/
let towerHeight = 3;
let startPosition = new THREE.Vector3(-7, floorLevel + floorThickness/2 + ballScale + towerHeight, 0);
const _gravity = 10;
const displacementFactor = 3.5;

/*=== variables ===*/
let v_u = 18;
let v_theta = 60;
let v_time = 0;
let v_opacity = 1;
let v_v0VectorVisible = false;
let v_captionVisible = false;
let v_dashedLineVisible = false;
let v_yDispVectorVisible = false;
let v_vxVectorVisible = false;
let v_vyVectorVisible = false;
let v_resultantVectorVisible = false;
let v_floorVisible = true;
let v_vecAdditionVisible = false;

let fromTheta = 0;
let toTheta = 30;
let v0Scale = 2;

let vecScaleFactor = 1;

let vectorX = new THREE.Vector3(1,0,-0.01);
let vectorY = new THREE.Vector3(0,1,-0.01);
let vecAdditionPosition = [0,0,-0.01];

const flightTime = getFlightTimeHeight(-towerHeight*displacementFactor, v_u, v_theta, _gravity);

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            v_{0} &= 18m/s  \\\\
            \\theta &= 60^\\circ \\\\
            h &= 10.5m
          \\end{aligned}
         \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 300, captionPosition: [4,2,0]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            y - y_{0} &= v_{0}sin(\\theta)t - \\frac{1}{2}gt^2 \\\\
            -10.5 - 0 &= 18sin(60)t - \\frac{1}{2}10t^2 \\\\
            t = 3.7s
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 500, captionPosition: [2,2,0]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            v_{x} &= v_{0}cos(\\theta) + a_{x}t \\\\
            v_{x} &= 18cos(60) - 0 \\\\
            v_{x} &= 9m/s
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 400, captionPosition: [2,2,0]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            v_{y} &= v_{0}sin(\\theta) - gt \\\\
            v_{y} &= 18sin(60) - 10*3.7 \\\\
            v_{y} &= -21.4m/s
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 500, captionPosition: [2,1.2,0]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            v &= \\sqrt{v_{x}^2 + v_{y}^2} \\\\
            v &= \\sqrt{9^2 + 21.4^2} \\\\
            v &= 23.2m/s
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 400, captionPosition: [2,1.2,0]
  },
]


function Lesson (props) {

  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [captionVisible, setCaptionVisible] = useState(false);  
  const [lineDashedVisible, setlineDashedVisible] = useState(true);
  const [vecAdditionVisible, setVecAdditionVisible] = useState(true);
  const [yDispVectorVisible, setYDispVectorVisible] = useState(false);  
  const [angleVisible, setAngleVisible] = useState(true);
  const [toAngle, setToAngle] = useState(60);
  const [captionIdx, setCaptionIdx] = useState(1);  
  const [vxVectorVisible, setVxVectorVisible] = useState(false);  
  const [vyVectorVisible, setVyVectorVisible] = useState(false);  
  const [resultantVectorVisible, setResultantVectorVisible] = useState(false);  
  const [floorVisible, setFloorVisible] = useState(true);  

  const ballRef = useRef();
  const v0VecRef = useRef();
  const vxVecRef = useRef();
  const vyVecRef = useRef();
  const resultantVecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const lineDashedRef = useRef();
  const yDispVecRef = useRef();
  const angleRef = useRef();
  const floorRef = useRef();
  const vecAddRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: 0, max: flightTime, step: 0.01, onChange: (value) => onTimeChange(value)},
    opacity: {value: v_opacity, min: 0, max: 1, step: 0.1, onChange: (value) => onOpacityChange(value), render: () => props.mode === 1},
    "caption index": {
      value: 1, options: [1,2,3,4,5], onChange: (value) => onCaptionsIdxChange(value), render: () => props.mode === 1},    
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "v0 vec": {value: v_v0VectorVisible, onChange: (value) => onV0VectorVisibleChange(value), render: () => props.mode === 1},
    "vx vec": {value: v_vxVectorVisible, onChange: (value) => onVxVectorVisibleChange(value), render: () => props.mode === 1},
    "vy vec": {value: v_vyVectorVisible, onChange: (value) => onVyVectorVisibleChange(value), render: () => props.mode === 1},
    "resultant": {value: v_resultantVectorVisible, onChange: (value) => onResultantVectorVisibleChange(value), render: () => props.mode === 1},
    "y disp": {value: v_yDispVectorVisible, onChange: (value) => onYDispVectorVisibleChange(value), render: () => props.mode === 1},
    "ref Line": {value: v_dashedLineVisible, onChange: (value) => onDashedLineVisibleChange(value), render: () => props.mode === 1},
    "floor": {value: v_floorVisible, onChange: (value) => onFloorVisibleChange(value), render: () => props.mode === 1},
    "vec back": {value: v_vecAdditionVisible, onChange: (value) => onVectorAdditionVisibleChange(value), render: () => props.mode === 1},
    "caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1},
  });

  // leva -- scenes
  const sceneConfig = (props.mode === 1) ? 
  { 
    "scene_1": button(() => {scene1()}),
  } :
  {};
  const {} = useControls('scenes',sceneConfig)

  // leva -- animations
  const {} = useControls('animations',{ 
    "launch": button(() => {launchProjectile()}),    
  })

  // Initialize
  useEffect (() => {
    if (props.mode === 1) {
      scene1();
    } else {
      scenePractice();
    }
  },[])

  /*=== Animation in every frame ===*/
  useFrame ((state,delta) => {
    
    const ballAnimate = (ballRef.currentTime<=ballRef.totalTimeTaken) ? true : false;
    if (!ballAnimate) {ballRef.animate = false}
    if (ballAnimate) {ballRef.currentTime += delta} 
    if (ballRef.current && ballAnimate && ballRef.animate) {
      ballRef.current.position.y = ballRef.startPosition.y + (ballRef.u*Math.sin(ballRef.theta*Math.PI/180)*ballRef.currentTime - 0.5*_gravity*ballRef.currentTime*ballRef.currentTime)/displacementFactor;      
      ballRef.current.position.x = ballRef.startPosition.x + (ballRef.u*Math.cos(ballRef.theta*Math.PI/180)*ballRef.currentTime)/displacementFactor;      

      setPositionsOfRelated (v_u, v_theta, _gravity, ballRef.currentTime);

    }

  },[]);

  /*==================================================================*/
  const scene1 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    v0VecRef.current.rotation.z = v_theta*Math.PI/180;

    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;
    resultantVecRef.current.position.x = ballRef.current.position.x;
    resultantVecRef.current.position.y = ballRef.current.position.y;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.totalTimeTaken = getFlightTimeHeight(-towerHeight*displacementFactor, v_u, v_theta, _gravity);

    lineDashedRef.current.position.x = startPosition.x;
    lineDashedRef.current.position.y = startPosition.y;
    lineDashedRef.current.scale.x = v_u*Math.cos(v_theta*Math.PI/180) * ballRef.totalTimeTaken / displacementFactor;

    /*=== visible ===*/
    setRefVisibility([ballRef, v0VecRef, trackParabolicLineRef, yDispVecRef, floorRef],true);
    setRefVisibility([lineDashedRef, vxVecRef, vyVecRef, resultantVecRef, vecAddRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setVxVectorVisible(false);
    setVyVectorVisible(false);
    setCaptionVisible(false);
    setYDispVectorVisible(true);
    setAngleVisible(true);
    setFloorVisible(true);
    setResultantVectorVisible(false);
    setlineDashedVisible(false);

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

  }

  /*==================================================================*/
  const scenePractice = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    v0VecRef.current.rotation.z = v_theta*Math.PI/180;

    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;
    resultantVecRef.current.position.x = ballRef.current.position.x;
    resultantVecRef.current.position.y = ballRef.current.position.y;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.totalTimeTaken = getFlightTimeHeight(-towerHeight*displacementFactor, v_u, v_theta, _gravity);

    lineDashedRef.current.position.x = startPosition.x;
    lineDashedRef.current.position.y = startPosition.y;
    lineDashedRef.current.scale.x = v_u*Math.cos(v_theta*Math.PI/180) * ballRef.totalTimeTaken / displacementFactor;

    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, lineDashedRef, vxVecRef, vyVecRef, resultantVecRef, vecAddRef],true);
    setRefVisibility([floorRef, v0VecRef, yDispVecRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setVxVectorVisible(true);
    setVyVectorVisible(true);
    setCaptionVisible(false);
    setYDispVectorVisible(false);
    setAngleVisible(false);
    setFloorVisible(false);
    setResultantVectorVisible(true);
    setlineDashedVisible(true);

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

  }

  /*==================================================================*/
  const launchProjectile = () => {        
    ballRef.currentTime = 0;
    ballRef.totalTimeTaken = getFlightTimeHeight(-towerHeight*displacementFactor, v_u, v_theta, _gravity);
    ballRef.animate = true;
    ballRef.positionIndex = 0;
  }

  /*==================================================================*/
  const setPositionsOfRelated = (u, theta, gravity, time) => {
    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;
    resultantVecRef.current.position.x = ballRef.current.position.x;
    resultantVecRef.current.position.y = ballRef.current.position.y;
    vecAddRef.current.position.x = ballRef.current.position.x;
    vecAddRef.current.position.y = ballRef.current.position.y;

    const vxMag = u*Math.cos(theta*Math.PI/180);
    const vyMag = u*Math.sin(theta*Math.PI/180) - gravity*time;
    const vResMag = Math.sqrt(vxMag*vxMag + vyMag*vyMag);

    vyVecRef.current.rotation.z = (vyMag >= 0) ? 90*Math.PI/180 : -90*Math.PI/180;
    resultantVecRef.current.rotation.z = Math.atan(vyMag/vxMag);

    const vecScale = 10;
    vxVecRef.current.scale.x = Math.abs(vxMag/vecScale);
    vyVecRef.current.scale.x = Math.abs(vyMag/vecScale);
    resultantVecRef.current.scale.x = Math.abs(vResMag/vecScale);

    vectorX.x = Math.abs(vxMag/vecScale);
    vectorY.y = Math.abs(vyMag/vecScale);

    vecAdditionPosition[0] = ballRef.current.position.x;
    vecAdditionPosition[1] = ballRef.current.position.y;

    vecAddRef.current.geometry.attributes.position.array[1*3] = Math.abs(vxMag/vecScale) * vecScaleFactor;
    vecAddRef.current.geometry.attributes.position.array[2*3] = Math.abs(vxMag/vecScale) * vecScaleFactor;
    vecAddRef.current.geometry.attributes.position.array[2*3+1] = vyMag/vecScale * vecScaleFactor;
    vecAddRef.current.geometry.attributes.position.array[3*3+1] = vyMag/vecScale * vecScaleFactor;
    vecAddRef.current.geometry.attributes.position.needsUpdate = true; // Mark for update

  }

  /*==================================================================*/
  const onTimeChange = (value) => {
    v_time = value;
    ballRef.time = v_time;
    const pos = getPosAtTime (v_u, v_theta, _gravity, v_time);

    ballRef.current.position.x = startPosition.x + pos.x/displacementFactor;
    ballRef.current.position.y = startPosition.y + pos.y/displacementFactor;

    if (ballRef.current.position.y < startPosition.y-towerHeight) {
      ballRef.current.position.y = startPosition.y-towerHeight;
    }

    const range = getFlightRangeHeight(-towerHeight*displacementFactor, v_u, v_theta, _gravity);
    if (ballRef.current.position.x > startPosition.x + range/displacementFactor) {
      ballRef.current.position.x = startPosition.x + range/displacementFactor;
    }

    setPositionsOfRelated (v_u, v_theta, _gravity, v_time);

  }

  /*==================================================================*/
  const onOpacityChange = (value) => {
    v_opacity = value;
    floorRef.current.material.opacity = v_opacity;    
    floorRef.current.material.transparent = true;
  }

  /*==================================================================*/
  const onV0VectorVisibleChange = (value) => {
    v_v0VectorVisible = value;
    v0VecRef.current.visible = value;
    setV0VectorVisible(value);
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
  const onDashedLineVisibleChange = (value) => {
    v_dashedLineVisible = value;
    lineDashedRef.current.visible = value;
    setlineDashedVisible(value);
  }

  /*==================================================================*/
  const onFloorVisibleChange = (value) => {
    v_floorVisible = value;
    floorRef.current.visible = value;
    setFloorVisible(value);
  }

  /*==================================================================*/
  const onVectorAdditionVisibleChange = (value) => {
    v_vecAdditionVisible = value;
    vecAddRef.current.visible = value;
    setVecAdditionVisible(value);
  }

  /*==================================================================*/
  const onYDispVectorVisibleChange  = (value) => {
    v_yDispVectorVisible = value;
    yDispVecRef.current.visible = value;
    setYDispVectorVisible(value);
  }

  /*==================================================================*/
  const onCaptionsIdxChange = (value) => {
    setCaptionIdx(value);
  }

  /*==================================================================*/
  const onVyVectorVisibleChange = (value) => {
    v_vyVectorVisible = value;
    vyVecRef.current.visible = value;
    setVyVectorVisible(value);
  }

  /*==================================================================*/
  const onVxVectorVisibleChange = (value) => {
    v_vxVectorVisible = value;
    vxVecRef.current.visible = value;
    setVxVectorVisible(value);
  }

  /*==================================================================*/
  const onResultantVectorVisibleChange  = (value) => {
    v_resultantVectorVisible = value;
    resultantVecRef.current.visible = value;
    setResultantVectorVisible(value);
  }

  return (
    <>
      <BoxFloor ref={floorRef} visible={floorVisible}></BoxFloor>

      <BoxFloor size={[5,0.5,2]} position={[-8.5,0,0]} color={"#bf4040"}></BoxFloor>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} position={[0,0,0]} scale={ballScale} color={'#85e085'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={v_theta} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.1} yDisplacement={-towerHeight*displacementFactor}></TrackParabolicLines>

      {/*=== V0 vector ===*/}
      <Arrow2D ref={v0VecRef} visible={v0VectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale} theta={60} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>

      {/*=== Y Displacement vector ===*/}
      <Arrow2D ref={yDispVecRef} visible={yDispVectorVisible} opacity={0.9} origin={[startPosition.x+1,startPosition.y,startPosition.z]} scale={towerHeight} theta={-90} color={'#ff6600'} hasLabel={true} labelRTheta={[0.3,90]} labelDiv={<div>h</div>}> </Arrow2D>

      {/*=== Vx & Vy vectors ===*/}
      <Arrow2D ref={vxVecRef} visible={vxVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={vecScaleFactor} theta={0} color={'#cc66ff'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>v<sub>x</sub></div>}> </Arrow2D>
      <Arrow2D ref={vyVecRef} visible={vyVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={vecScaleFactor} theta={90} color={'red'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>v<sub>y</sub></div>}> </Arrow2D>

      {/*=== Resultant vector ===*/}
      <Arrow2D ref={resultantVecRef} visible={resultantVectorVisible} opacity={0.9} origin={[3,3,0]} scale={vecScaleFactor} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>v</div>}> </Arrow2D>

      {/*=== Height Dimension ===*/}
      <Caption
        ref={captionRef}
        position={captionsArray[captionIdx-1].captionPosition}
        minWidth={captionsArray[captionIdx-1].captionWidth}
        center={false}
        headerDiv={null}
        style={{visibility: (captionVisible) ? 'visible' : 'hidden'}}
        labelDiv={captionsArray[captionIdx-1].caption}
      />

      {/*=== Dashed line for reference line connecting ball to cart ===*/}
      <LineDashed ref={lineDashedRef} visible={lineDashedVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={1} angle={0} color={'#66ffcc'} hasLabel={false} > </LineDashed>

      {/*=== Angle ===*/}
      <Angle ref={angleRef} visible={angleVisible} origin={[startPosition.x,startPosition.y,startPosition.z-0.001]} hasLabel={true} fromTheta={fromTheta} toTheta={toAngle} labelDiv={<div style={{fontSize:24}}>&theta;</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>

      {/*=== Vector Addition ===*/}
      <VectorAddition ref={vecAddRef} origin={vecAdditionPosition} vector1={vectorX} vector2={vectorY}></VectorAddition>

    </>

  );
};

export default Lesson;
