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
import Box from '../../common/Box';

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

let v_u2 = 20;
let v_theta2 = 55.72;

let v_time = 0;
let v_v0VectorVisible = false;
let v_xDispVectorVisible = false;
let v_yDispVectorVisible = false;
let v_captionVisible = false;

let fromTheta = 0;
let toTheta = 30;
let v0Scale = 3;

let labelDiv = <></>

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            v_{0} &= 20m/s  \\\\
            x &= 25m \\\\
            y &= 12.05m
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
            y &= xtan(\\theta) - \\frac{gx^2}{2v_{0}^2cos^2(\\theta)}  \\\\
            y &= x\\textcolor{blue}{tan(\\theta)} - \\frac{gx^2(1+\\textcolor{blue}{tan^2(\\theta)})}{2v_{0}^2}  \\\\
            12.05 &= 25\\textcolor{blue}{tan(\\theta)} - \\frac{10*25^2(1+\\textcolor{blue}{tan^2(\\theta)})}{2*20^2}  \\\\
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
            \\textcolor{blue}{tan^2(\\theta)} - 3.2\\textcolor{blue}{tan(\\theta)} + 2.5424 = 0 \\\\
            \\textcolor{blue}{tan(\\theta)} = 1.7326 \\textcolor{red}{\\text{ OR }} 1.4673 \\\\
            \\textcolor{blue}{\\theta} = 60^\\circ \\textcolor{red}{\\text{ OR }} 55.72^\\circ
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
  const ball2Ref = useRef();
  const xDispVecRef = useRef();
  const yDispVecRef = useRef();
  const v0VecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const trackParabolicLine2Ref = useRef();
  const angleRef = useRef();
  const wallRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: 0, max: 3.46, step: 0.01, onChange: (value) => onTimeChange(value)},
    "caption index": {
      value: 1, options: [1,2,3], onChange: (value) => onCaptionsIdxChange(value), render: () => props.mode === 1},    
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

    const ball2Animate = (ball2Ref.currentTime<=ball2Ref.totalTimeTaken) ? true : false;
    if (!ball2Animate) {ball2Ref.animate = false}
    if (ball2Animate) {ball2Ref.currentTime += delta} 
    if (ball2Ref.current && ball2Animate && ball2Ref.animate) {
      ball2Ref.current.position.y = ball2Ref.startPosition.y + (ball2Ref.u*Math.sin(ball2Ref.theta*Math.PI/180)*ball2Ref.currentTime - 0.5*_gravity*ball2Ref.currentTime*ball2Ref.currentTime)/displacementFactor;      
      ball2Ref.current.position.x = ball2Ref.startPosition.x + (ball2Ref.u*Math.cos(ball2Ref.theta*Math.PI/180)*ball2Ref.currentTime)/displacementFactor;      

      /*=== set positions of vel vector, angles ===*/
      //setPositionsOfRelated(v_u2, v_theta2, _gravity, ball2Ref.currentTime);

    }

  },[]);  


  /*==================================================================*/
  const scene1 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    v0VecRef.current.rotation.z = 60*Math.PI/180;

    wallRef.current.position.x = startPosition.x + 25/displacementFactor;
    wallRef.current.position.y = startPosition.y + 5/2;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    const range = v_u*v_u*Math.sin(v_theta*Math.PI/180)/_gravity;
    // Time taken to reach the target
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity) * (25-1.2)/range;

    ball2Ref.u = v_u2;
    ball2Ref.theta = v_theta2;
    ball2Ref.animate = false;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    const range2 = v_u2*v_u2*Math.sin(v_theta2*Math.PI/180)/_gravity;
    // Time taken to reach the target
    ball2Ref.totalTimeTaken = getFlightTime(v_u2, v_theta2, _gravity) * (25-1.2)/range2;

    labelDiv = <div>x</div>;

    /*=== visible ===*/
    setRefVisibility([ballRef, v0VecRef, trackParabolicLineRef],true);
    setRefVisibility([xDispVecRef, yDispVecRef, trackParabolicLine2Ref, ball2Ref],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setXDispVectorVisible(false);
    setYDispVectorVisible(false);
    setAngleVisible(true);

  }

  /*==================================================================*/
  const scene2 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    ball2Ref.current.position.x = startPosition.x;
    ball2Ref.current.position.y = startPosition.y;

    v0VecRef.current.rotation.z = 60*Math.PI/180;

    wallRef.current.position.x = startPosition.x + 25/displacementFactor;
    wallRef.current.position.y = startPosition.y + 5/2;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    const range = v_u*v_u*Math.sin(v_theta*Math.PI/180)/_gravity;
    // Time taken to reach the target
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity) * (25-1.2)/range;

    ball2Ref.u = v_u2;
    ball2Ref.theta = v_theta2;
    ball2Ref.animate = false;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    const range2 = v_u2*v_u2*Math.sin(v_theta2*Math.PI/180)/_gravity;
    // Time taken to reach the target
    ball2Ref.totalTimeTaken = getFlightTime(v_u2, v_theta2, _gravity) * (25-1.2)/range2;

    labelDiv = <div>x</div>;

    /*=== visible ===*/
    setRefVisibility([ballRef, ball2Ref, v0VecRef, trackParabolicLineRef, trackParabolicLine2Ref],true);
    setRefVisibility([xDispVecRef, yDispVecRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setXDispVectorVisible(false);
    setYDispVectorVisible(false);
    setAngleVisible(true);

  }


  /*==================================================================*/
  const launchProjectile = () => {        

    ballRef.currentTime = 0;
    ball2Ref.totalTimeTaken = (25-1.2) / (v_u*Math.cos(v_theta*Math.PI/180));
    ballRef.animate = true;
    ballRef.positionIndex = 0;

    ball2Ref.currentTime = 0;
    ball2Ref.totalTimeTaken = (25-1.2) / (v_u2*Math.cos(v_theta2*Math.PI/180));
    ball2Ref.animate = true;
    ball2Ref.positionIndex = 0;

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

    yDispVecRef.current.position.x = ballRef.current.position.x - 0.3;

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

      {/*=== Wall ===*/}
      <Box ref={wallRef} size={[0.25,5,0.25]} color={"#cc9900"}></Box>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} position={[0,-3,0]} scale={ballScale} color={'#85e085'} ></Ball>

      {/*=== Second ball ===*/}
      <Ball ref={ball2Ref} position={[0,-3,0]} scale={ballScale} color={'#ffa64d'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={v_theta} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.1}></TrackParabolicLines>
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u2} theta={v_theta2} ref={trackParabolicLine2Ref} displacementFactor={displacementFactor} size={0.1}></TrackParabolicLines>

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
