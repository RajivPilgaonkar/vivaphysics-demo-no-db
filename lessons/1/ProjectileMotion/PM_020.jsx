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
let v_xDispVectorVisible = false;
let v_heightVectorVisible = false;

let fromTheta = 0;
let toTheta = 30;
let v0Scale = 2;

const flightTime = getFlightTimeHeight(-towerHeight*displacementFactor, v_u, v_theta, _gravity);
const timeToMid = v_u*Math.sin(v_theta*Math.PI/180)/_gravity;
const midRange = v_u*Math.cos(v_theta*Math.PI/180)*timeToMid;
const midHeight = v_u*Math.sin(v_theta*Math.PI/180)*timeToMid - 0.5*_gravity*timeToMid*timeToMid;
const midPosition = new THREE.Vector3(-7+midRange/displacementFactor, startPosition.y, startPosition.z);

let vecScaleFactor = midHeight/displacementFactor;

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            v_{0} &= 18m/s  \\\\
            \\theta &= 60^\\circ \\\\
            h &= 10.5m \\\\
            t &= 3.7s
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
            R &= v_{0}cos(\\theta)t \\\\
            &= 18cos(60)*3.7 \\\\
            &= 33.3s
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 300, captionPosition: [5,2.5,0]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            v_{y} &= v_{0}sin(\\theta) - gt \\\\
            0 &= 18sin(60) - 10t \\\\
            t &= 1.56s
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 400, captionPosition: [4,2.5,0]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            y-y_{0} &= v_{0}sin(\\theta)t - \\frac{1}{2}gt^2 \\\\
            H-0 &= 18sin(60)*1.56 - \\frac{1}{2}10(1.56)^2 \\\\
            H &= 12.15m
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 480, captionPosition: [3,1.2,0]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            H + h &= 12.15 + 10.5 \\\\
            &= 22.65m
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 300, captionPosition: [4,2,0]
  },
]


function Lesson (props) {

  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [captionVisible, setCaptionVisible] = useState(false);  
  const [lineDashedVisible, setlineDashedVisible] = useState(true);
  const [yDispVectorVisible, setYDispVectorVisible] = useState(false);  
  const [angleVisible, setAngleVisible] = useState(true);
  const [toAngle, setToAngle] = useState(60);
  const [captionIdx, setCaptionIdx] = useState(1);  
  const [heightVectorVisible, setHeightVectorVisible] = useState(false);  
  const [xDispVectorVisible, setXDispVectorVisible] = useState(false);  
  const [xScale, setXScale] = useState(1);

  const ballRef = useRef();
  const v0VecRef = useRef();
  const heightVecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const lineDashedRef = useRef();
  const yDispVecRef = useRef();
  const angleRef = useRef();
  const xDispVecRef = useRef();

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
    "Height": {value: v_heightVectorVisible, onChange: (value) => onHeightVectorVisibleChange(value), render: () => props.mode === 1},
    "Range": {value: v_xDispVectorVisible, onChange: (value) => onXDispVectorVisibleChange(value), render: () => props.mode === 1},
    "y disp": {value: v_yDispVectorVisible, onChange: (value) => onYDispVectorVisibleChange(value), render: () => props.mode === 1},
    "ref Line": {value: v_dashedLineVisible, onChange: (value) => onDashedLineVisibleChange(value), render: () => props.mode === 1},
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
    setRefVisibility([ballRef, v0VecRef, trackParabolicLineRef, yDispVecRef],true);
    setRefVisibility([lineDashedRef, heightVecRef, xDispVecRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setHeightVectorVisible(false);
    setXDispVectorVisible(false);
    setCaptionVisible(false);
    setYDispVectorVisible(true);
    setAngleVisible(true);    

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

  }

  /*==================================================================*/
  const scenePractice = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    v0VecRef.current.rotation.z = v_theta*Math.PI/180;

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
    setRefVisibility([ballRef, trackParabolicLineRef, lineDashedRef, heightVecRef],true);
    setRefVisibility([v0VecRef, yDispVecRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setHeightVectorVisible(true);
    setCaptionVisible(false);
    setYDispVectorVisible(false);
    setAngleVisible(false);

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

    const pos = getPosAtTime(u, theta, gravity, time);
    const xDisp = pos.x;

    setXScale(xDisp / displacementFactor);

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
  const onHeightVectorVisibleChange = (value) => {
    v_heightVectorVisible = value;
    heightVecRef.current.visible = value;
    setHeightVectorVisible(value);
  }

  /*==================================================================*/
  const onXDispVectorVisibleChange  = (value) => {
    v_xDispVectorVisible = value;
    xDispVecRef.current.visible = value;
    setXDispVectorVisible(value);
  }

  return (
    <>
      <BoxFloor ></BoxFloor>

      <BoxFloor size={[5,0.5,2]} position={[-8.5,0,0]} color={"#bf4040"}></BoxFloor>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} position={[0,0,0]} scale={ballScale} color={'#85e085'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={v_theta} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.1} yDisplacement={-towerHeight*displacementFactor}></TrackParabolicLines>

      {/*=== V0 vector ===*/}
      <Arrow2D ref={v0VecRef} visible={v0VectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale} theta={60} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>

      {/*=== Y Displacement vector ===*/}
      <Arrow2D ref={yDispVecRef} visible={yDispVectorVisible} opacity={0.9} origin={[startPosition.x+1,startPosition.y,startPosition.z]} scale={towerHeight} theta={-90} color={'#ff6600'} hasLabel={true} labelRTheta={[0.3,90]} labelDiv={<div>h</div>}> </Arrow2D>

      {/*=== Height Vector ===*/}
      <Arrow2D ref={heightVecRef} visible={heightVectorVisible} opacity={0.9} origin={[midPosition.x,midPosition.y,midPosition.z]} scale={vecScaleFactor} theta={90} color={'red'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>H</div>}> </Arrow2D>

      {/*=== X Displacement vector ===*/}
      <Arrow2D ref={xDispVecRef} visible={xDispVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={xScale} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,-90]} labelDiv={<div>Range</div>}> </Arrow2D>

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

    </>

  );
};

export default Lesson;
