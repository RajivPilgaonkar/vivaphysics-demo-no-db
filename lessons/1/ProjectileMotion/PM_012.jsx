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
let v_v0VectorVisible = false;
let v_xDispVectorVisible = false;
let v_yDispVectorVisible = false;
let v_captionVisible = false;

let fromTheta = 0;
let toTheta = 60;
let v0Scale = 3;

let labelDiv = <></>

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            x &= v_{0}cos(\\theta)t  \\\\
            y &= v_{0}cos(\\theta)t - \\frac{1}{2}gt^2 \\\\
          \\end{aligned}
         \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 400, captionPosition: [4,2,0]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            y &= v_{0}sin(\\theta)\\frac{x}{v_{0}cos(\\theta)} - \\frac{1}{2}g {(\\frac{x}{v_{0}cos(\\theta)}})^2 \\\\
            &= xtan(\\theta) - \\frac{gx^2}{2v_{0}^2cos^2(\\theta)}  \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 600, captionPosition: [2,2,0]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            y &= xtan(\\theta) - \\frac{gx^2\\textcolor{blue}{sin(\\theta)}}{2v_{0}^2cos(\\theta)cos(\\theta)\\textcolor{blue}{sin(\\theta)}}   \\\\
            &= xtan(\\theta) - \\frac{gx^2\\tan(\\theta)}{v_{0}^2sin(2\\theta)}   \\\\
            &= xtan(\\theta) - \\frac{x^2\\tan(\\theta)}{R}   \\\\
            &= xtan(\\theta)(1 - \\frac{x}{R})   \\\\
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
            y &= xtan(\\theta) - \\frac{gx^2}{2v_{0}^2cos^2(\\theta)}  \\\\
            y &= xtan(\\theta) - \\frac{gx^2sec^2(\\theta)}{2v_{0}^2}  \\\\
            y &= x\\textcolor{blue}{tan(\\theta)} - \\frac{gx^2(1+\\textcolor{blue}{tan^2(\\theta)})}{2v_{0}^2}  \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 500, captionPosition: [2,1.2,0]
  },
]


function Lesson (props) {

  const [xDispVectorVisible, setXDispVectorVisible] = useState(false);  
  const [yDispVectorVisible, setYDispVectorVisible] = useState(false);  
  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [captionVisible, setCaptionVisible] = useState(false);  
  const [angleVisible, setAngleVisible] = useState(true);
  const [toAngle, setToAngle] = useState(60);
  const [xScale, setXScale] = useState(1);
  const [yScale, setYScale] = useState(1);
  const [captionIdx, setCaptionIdx] = useState(1);  

  const ballRef = useRef();
  const xDispVecRef = useRef();
  const yDispVecRef = useRef();
  const v0VecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const angleRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: 0, max: 3.46, step: 0.01, onChange: (value) => onTimeChange(value)},
    "caption index": {
      value: 1, options: [1,2,3,4], onChange: (value) => onCaptionsIdxChange(value), render: () => props.mode === 1},    
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "v0 vec": {value: v_v0VectorVisible, onChange: (value) => onV0VectorVisibleChange(value), render: () => props.mode === 1},
    "x": {value: v_xDispVectorVisible, onChange: (value) => onXDispVectorVisibleChange(value), render: () => props.mode === 1},
    "y": {value: v_yDispVectorVisible, onChange: (value) => onYDispVectorVisibleChange(value), render: () => props.mode === 1},
    "caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1},
  });

  // leva -- scenes
  const sceneConfig = (props.mode === 1) ? 
  { 
    "scene_1": button(() => {scene1()}),
    "scene_2": button(() => {scene2()}),
    "scene_3": button(() => {scene3()}),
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

    v0VecRef.current.rotation.z = 60*Math.PI/180;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);

    labelDiv = <div>x</div>;

    /*=== visible ===*/
    setRefVisibility([ballRef, v0VecRef, trackParabolicLineRef],true);
    setRefVisibility([xDispVecRef, yDispVecRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setXDispVectorVisible(false);
    setYDispVectorVisible(false);
    setAngleVisible(true);

  }

  /*==================================================================*/
  const scenePractice = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    v0VecRef.current.rotation.z = 60*Math.PI/180;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);

    labelDiv = <div>x</div>;

    /*=== visible ===*/
    setRefVisibility([ballRef, v0VecRef, trackParabolicLineRef, xDispVecRef, yDispVecRef],true);
    setRefVisibility([],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setXDispVectorVisible(true);
    setYDispVectorVisible(true);
    setAngleVisible(true);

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
  const onCaptionsIdxChange = (value) => {
    setCaptionIdx(value);
  }

  /*==================================================================*/
  const setPositionsOfRelated = (u, theta, gravity, time) => {

    const pos = getPosAtTime(u, theta, gravity, time);
    const xDisp = pos.x;
    const yDisp = pos.y;

    setXScale(xDisp / displacementFactor);
    setYScale(yDisp / displacementFactor);
    
  }

  /*==================================================================*/
  const onV0VectorVisibleChange = (value) => {
    v_v0VectorVisible = value;
    v0VecRef.current.visible = value;
    setV0VectorVisible(value);
  }

  /*==================================================================*/
  const onXDispVectorVisibleChange  = (value) => {
    v_xDispVectorVisible = value;
    xDispVecRef.current.visible = value;
    setXDispVectorVisible(value);
  }

  /*==================================================================*/
  const onYDispVectorVisibleChange  = (value) => {
    v_yDispVectorVisible = value;
    yDispVecRef.current.visible = value;
    setYDispVectorVisible(value);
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
      <BoxFloor ></BoxFloor>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} position={[0,-3,0]} scale={ballScale} color={'#85e085'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={v_theta} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.1}></TrackParabolicLines>

      {/*=== V0 vector ===*/}
      <Arrow2D ref={v0VecRef} visible={v0VectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale} theta={60} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>

      {/*=== X Displacement vector ===*/}
      <Arrow2D ref={xDispVecRef} visible={xDispVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={xScale} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,-90]} labelDiv={labelDiv}> </Arrow2D>

      {/*=== Y Displacement vector ===*/}
      <Arrow2D ref={yDispVecRef} visible={yDispVectorVisible} opacity={0.9} origin={[startPosition.x-0.5,startPosition.y,startPosition.z]} scale={yScale} theta={90} color={'#ff6600'} hasLabel={true} labelRTheta={[0.3,90]} labelDiv={<div>y</div>}> </Arrow2D>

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

      {/*=== Angle ===*/}
      <Angle ref={angleRef} visible={angleVisible} origin={[startPosition.x,startPosition.y,startPosition.z-0.001]} hasLabel={true} fromTheta={fromTheta} toTheta={toAngle} labelDiv={<div style={{fontSize:24}}>&theta;</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>

    </>

  );
};

export default Lesson;
