import React, {useState, useEffect, useRef, Suspense} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber'
import {useControls,button } from 'leva';
import {getFlightTime, getPosAtTime} from './common/UtilityFunctions'
import {MathJaxContext, MathJax} from 'better-react-mathjax'
import {setRefVisibility} from '../../common/Utilities';
import BoxFloor from '../../common/BoxFloor';
import Ball from '../../common/Ball';
import Arrow2D from '../../common/Arrow2D';
import TrackParabolicLines from '../../common/TrackParabolicLines';
import Caption from '../../common/Caption';
import VectorAddition from '../../common/VectorAddition';
import Angle from '../../common/Angle';

/*=== set for positioning ===*/
const floorLevel = -3;
const floorThickness = 0.5;
let ballScale = 0.3;

/*=== constants ===*/
let startPosition = new THREE.Vector3(-7, floorLevel + floorThickness/2 + ballScale, 0);
const _gravity = 10;
const displacementFactor = 3.5;

/*=== variables ===*/
let v_u = 20;
let v_theta = 60;
let v_time = 0;
let v_opacity = 1;
let v_v0VectorVisible = false;
let v_v0xVectorVisible = false;
let v_v0yVectorVisible = false;
let v_vxVectorVisible = false;
let v_vyVectorVisible = false;
let v_resultantVectorVisible = false;
let v_captionVisible = false;

let fromTheta = 0;
let toTheta = 60;
let v0Scale = 3;
let v0xScale = 3*Math.cos(v_theta*Math.PI/180);
let v0yScale = 3*Math.sin(v_theta*Math.PI/180);

let caption = [<></>];
let captionWidth = 400;
let captionPosition = [0,3,0];

let vecScaleFactor = 2;

let vectorX = new THREE.Vector3(1,0,-0.01);
let vectorY = new THREE.Vector3(0,1,-0.01);
let vecAdditionPosition = [0,0,-0.01];

function Lesson (props) {

  const [resultantVectorVisible, setResultantVectorVisible] = useState(false);  
  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [v0xVectorVisible, setV0xVectorVisible] = useState(true);  
  const [v0yVectorVisible, setV0yVectorVisible] = useState(true);  
  const [vxVectorVisible, setVxVectorVisible] = useState(false);  
  const [vyVectorVisible, setVyVectorVisible] = useState(false);  
  const [captionVisible, setCaptionVisible] = useState(false);  
  const [angleVisible, setAngleVisible] = useState(true);
  const [toAngle, setToAngle] = useState(60);

  const ballRef = useRef();
  const resultantVecRef = useRef();
  const v0VecRef = useRef();
  const v0xVecRef = useRef();
  const v0yVecRef = useRef();
  const vxVecRef = useRef();
  const vyVecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const vecAddRef = useRef();
  const floorRef = useRef();
  const angleRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: 0, max: 3.46, step: 0.01, onChange: (value) => onTimeChange(value)},
    opacity: {value: v_opacity, min: 0, max: 1, step: 0.1, onChange: (value) => onOpacityChange(value), render: () => props.mode === 1},
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "v0 vec": {value: v_v0VectorVisible, onChange: (value) => onV0VectorVisibleChange(value), render: () => props.mode === 1},
    "v0x vec": {value: v_v0xVectorVisible, onChange: (value) => onV0xVectorVisibleChange(value), render: () => props.mode === 1},
    "v0y vec": {value: v_v0yVectorVisible, onChange: (value) => onV0yVectorVisibleChange(value), render: () => props.mode === 1},
    "vx vec": {value: v_vxVectorVisible, onChange: (value) => onVxVectorVisibleChange(value), render: () => props.mode === 1},
    "vy vec": {value: v_vyVectorVisible, onChange: (value) => onVyVectorVisibleChange(value), render: () => props.mode === 1},
    "resultant": {value: v_resultantVectorVisible, onChange: (value) => onResultantVectorVisibleChange(value), render: () => props.mode === 1},
    "caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1},
  });

  // leva -- scenes
  const sceneConfig = (props.mode === 1) ? 
  { 
    "scene_1": button(() => {scene1()}),
    "scene_2": button(() => {scene2()}),
    "scene_3": button(() => {scene3()}),
    "scene_4": button(() => {scene4()}),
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

      /*=== set positions of vel vector, angles ===*/
      setPositionsOfRelated(v_u, v_theta, _gravity, ballRef.currentTime);

    }

  },[]);

  /*==================================================================*/
  const scene1 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.rotation.z = 90*Math.PI/180;
    resultantVecRef.current.position.x = ballRef.current.position.x;
    resultantVecRef.current.position.y = ballRef.current.position.y;

    floorRef.current.visible = true;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    /*=== caption ===*/
    caption = [<></>]

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, v0VecRef, v0xVecRef, v0yVecRef],true);
    setRefVisibility([resultantVecRef, vxVecRef, vyVecRef, vecAddRef, angleRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setV0xVectorVisible(true);
    setV0yVectorVisible(true);
    setVxVectorVisible(false);
    setVyVectorVisible(false);
    setCaptionVisible(false);
    setResultantVectorVisible(false);
    setAngleVisible(false);

  }

  /*==================================================================*/
  const scene2 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.rotation.z = 90*Math.PI/180;
    resultantVecRef.current.position.x = ballRef.current.position.x;
    resultantVecRef.current.position.y = ballRef.current.position.y;

    floorRef.current.visible = false;
    floorRef.current.material.opacity = 0.3;
    floorRef.current.material.transparent = true;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    
    /*=== caption ===*/
    caption = [<div style={{color: 'black', fontSize: 24}}>The resultant velocity is <strong style={{color: 'red'}}>tangential</strong> to the path. It also changes in magnitude and direction along the trajectory.</div>]
    captionWidth = 400;
    captionPosition = [4,3,0];

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, vxVecRef, vyVecRef, vecAddRef, resultantVecRef ],true);
    setRefVisibility([v0VecRef, v0xVecRef, v0yVecRef, angleRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setVxVectorVisible(true);
    setVyVectorVisible(true);
    setCaptionVisible(false);
    setResultantVectorVisible(true);
    setAngleVisible(false);

  }

  /*==================================================================*/
  const scene3 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.rotation.z = 90*Math.PI/180;
    resultantVecRef.current.position.x = ballRef.current.position.x;
    resultantVecRef.current.position.y = ballRef.current.position.y;

    floorRef.current.visible = false;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    /*=== caption ===*/    
    caption = [<div style={{color: 'black', fontSize: 24}}>The net velocity along the trajectory <strong style={{color: 'red'}}>decreases on the way up</strong> and <strong style={{color: 'red'}}>increases on the way down</strong>.</div>]
    captionWidth = 450;
    captionPosition = [3,3,0];

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);
    
    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, vxVecRef, vyVecRef, resultantVecRef, vecAddRef],true);
    setRefVisibility([v0VecRef, v0xVecRef, v0yVecRef, angleRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setVxVectorVisible(true);
    setVyVectorVisible(true);
    setCaptionVisible(false);
    setResultantVectorVisible(true);
    setAngleVisible(false);

  }

  /*==================================================================*/
  const scene4 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.rotation.z = 90*Math.PI/180;
    resultantVecRef.current.position.x = ballRef.current.position.x;
    resultantVecRef.current.position.y = ballRef.current.position.y;

    floorRef.current.visible = false;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    /*=== caption ===*/
    caption = [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{`\
        \\begin{aligned}
          v &= \\sqrt{v_x^2 + v_y^2} \\\\
          \\alpha &= \\tan^{-1}\\left(\\frac{v_y}{v_x}\\right)  \\\\
        \\end{aligned}
      \
    `}</MathJax></MathJaxContext></div>,
    ]
    captionWidth = 300;
    captionPosition = [4,2.5,0];

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);
    
    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, vxVecRef, vyVecRef, vecAddRef, resultantVecRef, angleRef],true);
    setRefVisibility([v0VecRef, v0xVecRef, v0yVecRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setVxVectorVisible(true);
    setVyVectorVisible(true);
    setCaptionVisible(false);
    setResultantVectorVisible(true);
    setAngleVisible(true);

  }

  /*==================================================================*/
  const scenePractice = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.rotation.z = 90*Math.PI/180;
    resultantVecRef.current.position.x = ballRef.current.position.x;
    resultantVecRef.current.position.y = ballRef.current.position.y;

    floorRef.current.visible = false;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    /*=== caption ===*/
    caption = [<div style={{color: 'black', fontSize: 24}}>The velocity along the x-axis <strong style={{color: 'red'}}>is constant</strong>.</div>]
    captionWidth = 400;
    captionPosition = [4,3,0];
    
    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, vxVecRef, vyVecRef, resultantVecRef],true);
    setRefVisibility([v0VecRef, v0xVecRef, v0yVecRef, angleRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setVxVectorVisible(true);
    setVyVectorVisible(true);
    setCaptionVisible(false);
    setResultantVectorVisible(true);
    setAngleVisible(false);

  }

  /*==================================================================*/
  const launchProjectile = () => {        
    ballRef.currentTime = 0;
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);
    ballRef.animate = true;
    ballRef.positionIndex = 0;

  }

  /*==================================================================*/
  const onTimeChange = (value) => {
    v_time = value;
    ballRef.time = v_time;
    const pos = getPosAtTime (v_u, v_theta, _gravity, v_time);

    ballRef.current.position.x = startPosition.x + pos.x/displacementFactor;
    ballRef.current.position.y = startPosition.y + pos.y/displacementFactor;

    setPositionsOfRelated(v_u, v_theta, _gravity, v_time);  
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

    const resAngle = Math.atan(vyMag/vxMag) * 180/Math.PI;
    if (angleRef.current) {
      angleRef.current.position.x = ballRef.current.position.x;
      angleRef.current.position.y = ballRef.current.position.y;  
    }
    toTheta = resAngle;
    setToAngle(resAngle);

  }

  /*==================================================================*/
  const onOpacityChange = (value) => {
    v_opacity = value;
    ballRef.current.material.opacity = v_opacity;    
    ballRef.current.material.transparent = true;
  }

  /*==================================================================*/
  const onV0VectorVisibleChange = (value) => {
    v_v0VectorVisible = value;
    v0VecRef.current.visible = value;
    setV0VectorVisible(value);
  }

  /*==================================================================*/
  const onV0xVectorVisibleChange = (value) => {
    v_v0xVectorVisible = value;
    v0xVecRef.current.visible = value;
    setV0xVectorVisible(value);
  }

  /*==================================================================*/
  const onV0yVectorVisibleChange = (value) => {
    v_v0yVectorVisible = value;
    v0yVecRef.current.visible = value;
    setV0yVectorVisible(value);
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

  /*==================================================================*/
  const onCaptionVisibleChange = (value) => {
    v_captionVisible = value;
    if (captionRef.current) {
      captionRef.current.visible = value;
    }
    setCaptionVisible(value);
  }

  return (
    <>
      <BoxFloor ref={floorRef} ></BoxFloor>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} position={[0,-3,0]} scale={ballScale} color={'#85e085'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={v_theta} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.1}></TrackParabolicLines>

      {/*=== V0 vector ===*/}
      <Arrow2D ref={v0VecRef} visible={v0VectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale} theta={60} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>
      <Arrow2D ref={v0xVecRef} visible={v0xVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0xScale} theta={0} color={'red'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0x</sub></div>}> </Arrow2D>
      <Arrow2D ref={v0yVecRef} visible={v0yVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0yScale} theta={90} color={'green'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0y</sub></div>}> </Arrow2D>

      {/*=== Vx & Vy vectors ===*/}
      <Arrow2D ref={vxVecRef} visible={vxVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={vecScaleFactor} theta={0} color={'#cc66ff'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>v<sub>x</sub></div>}> </Arrow2D>
      <Arrow2D ref={vyVecRef} visible={vyVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={vecScaleFactor} theta={0} color={'red'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>v<sub>y</sub></div>}> </Arrow2D>

      {/*=== Resultant vector ===*/}
      <Arrow2D ref={resultantVecRef} visible={resultantVectorVisible} opacity={0.9} origin={[3,3,0]} scale={vecScaleFactor} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>v</div>}> </Arrow2D>

      {/*=== Height Dimension ===*/}
      <Caption
        ref={captionRef}
        position={captionPosition}
        minWidth={captionWidth}
        center={false}
        headerDiv={null}
        style={{visibility: (captionVisible) ? 'visible' : 'hidden'}}
        labelDiv={caption}
      />

      {/*=== Angle ===*/}
      <Angle ref={angleRef} visible={angleVisible} origin={[startPosition.x,startPosition.y,startPosition.z-0.001]} hasLabel={true} fromTheta={fromTheta} toTheta={toAngle} labelDiv={<div><img src="/images/symbols/alpha.png" width="20" height="20" ></img></div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>

      {/*=== Vector Addition ===*/}
      <VectorAddition ref={vecAddRef} origin={vecAdditionPosition} vector1={vectorX} vector2={vectorY}></VectorAddition>

    </>

  );
};

export default Lesson;
