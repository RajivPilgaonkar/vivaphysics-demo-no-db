import React, {useState, useEffect, useRef, Suspense} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber'
import {useControls,button } from 'leva';
import {getPosAtTime, getFlightTimeIncline} from './common/UtilityFunctions'
import {MathJaxContext, MathJax} from 'better-react-mathjax'
import {setRefVisibility} from '../../common/Utilities';
import BoxFloor from '../../common/BoxFloor';
import Ball from '../../common/Ball';
import Arrow2D from '../../common/Arrow2D';
import TrackParabolicLines from '../../common/TrackParabolicLines';
import Caption from '../../common/Caption';
import Angle from '../../common/Angle';
import Incline from '../../common/Incline';

/*=== set for positioning ===*/
const floorLevel = -3;
const floorThickness = 0.5;
let ballScale = 0.3;

/*=== constants ===*/
let startPosition = new THREE.Vector3(-7, floorLevel + floorThickness/2 + ballScale, 0);
const _gravity = 10;
const displacementFactor = 3.5;
const inclineAngle = 25;
const ballSeparation = 12;
const startPosition2 = new THREE.Vector3(startPosition.x + ballSeparation*Math.cos(inclineAngle*Math.PI/180), startPosition.y + ballSeparation*Math.sin(inclineAngle*Math.PI/180), startPosition.z);
const alpha2 = (45 + inclineAngle/2);

/*=== variables ===*/
let v_u = 20;
let v_theta = 60;
let v_time = 0;
let v_v0VectorVisible = false;
let v_captionVisible = false;
let v_inclineVisible = true;

let fromTheta = 0;
let v0Scale = 2;

const flightTime = getFlightTimeIncline (v_u, v_theta, _gravity, inclineAngle);

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            \\alpha &= 45^\\circ - \\frac{\\beta}{2} \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 300, captionPosition: [4,2,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            \\alpha &= 45^\\circ - \\frac{\\beta}{2} \\\\
            \\alpha &= 45 - \\frac{25}{2} \\\\
            \\alpha &= 32.5^\\circ
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 300, captionPosition: [4,2,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            \\theta &= \\alpha + \\beta \\\\
            &= 32.5 + 25 \\\\
            &= 57.5^\\circ
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 300, captionPosition: [4,2,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            \\alpha &= 45^\\circ + \\frac{\\beta}{2} \\\\
            \\alpha &= 45 + \\frac{25}{2} \\\\
            \\alpha &= 57.5^\\circ
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 300, captionPosition: [-4,2,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            R &= \\frac{2v_{0}^2sin\\alpha cos(\\alpha+\\beta)}{g cos^2\\beta}  \\\\
            \\frac{dR}{d\\alpha} &= cos\\alpha cos(\\alpha + \\beta) - sin\\alpha sin(\\alpha + \\beta) \\\\
            0 &= cos(\\alpha + \\alpha + \\beta) \\\\
            2\\alpha + \\beta &= \\frac{\\pi}{2} \\\\
            \\alpha &= 45 - \\frac{\\beta}{2}
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 600, captionPosition: [0,1,0.03]
  },

]


function Lesson (props) {

  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [captionVisible, setCaptionVisible] = useState(false);  
  const [angleVisible, setAngleVisible] = useState(true);
  const [angle2Visible, setAngle2Visible] = useState(true);
  const [inclineVisible, setInclineVisible] = useState(true);
  const [toAngle, setToAngle] = useState(60);
  const [captionIdx, setCaptionIdx] = useState(1);  
  const [track2Visible, setTrack2Visible] = useState(false);  

  const ballRef = useRef();
  const ball2Ref = useRef();
  const v0VecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const trackMaxParabolicLineRef = useRef();
  const trackMax2ParabolicLineRef = useRef();
  const angleRef = useRef();
  const angle2Ref = useRef();
  const inclineRef = useRef();
  const inclineAngleRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: 0, max: flightTime, step: 0.01, onChange: (value) => onTimeChange(value), render: () => props.mode === 1},
    angle: {value: v_theta, min: 40, max: 70, step: 1, onChange: (value) => onThetaChange(value)},
    "caption index": {
      value: 1, options: [1,2,3,4,5], onChange: (value) => onCaptionsIdxChange(value), render: () => props.mode === 1},    
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "v0 vec": {value: v_v0VectorVisible, onChange: (value) => onV0VectorVisibleChange(value), render: () => props.mode === 1},
    "incline": {value: v_inclineVisible, onChange: (value) => onInclineVisibleChange(value), render: () => props.mode === 1},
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

      const pos1 = getPosAtTime (ballRef.u, ballRef.theta, _gravity, ballRef.currentTime);

      ballRef.current.position.x = startPosition.x + pos1.x/displacementFactor;
      ballRef.current.position.y = startPosition.y + pos1.y/displacementFactor;

      /*=== set positions of vel vector, angles ===*/
      setPositionsOfRelated(v_u, v_theta, _gravity, ballRef.currentTime);

    }

    const ball2Animate = (ball2Ref.currentTime<=ball2Ref.totalTimeTaken) ? true : false;
    if (!ball2Animate) {ball2Ref.animate = false}
    if (ball2Animate) {ball2Ref.currentTime += delta} 
    if (ball2Ref.current && ball2Animate && ball2Ref.animate) {

      const pos2 = getPosAtTime (ball2Ref.u, ball2Ref.theta, _gravity, ball2Ref.currentTime);

      ball2Ref.current.position.x = startPosition.x + pos2.x/displacementFactor;
      ball2Ref.current.position.y = startPosition.y + pos2.y/displacementFactor;
  
    }

  },[]);  


  /*==================================================================*/
  const scene1 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    ball2Ref.current.position.x = startPosition2.x;
    ball2Ref.current.position.y = startPosition2.y;

    v0VecRef.current.rotation.z = 60*Math.PI/180;
    
    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.totalTimeTaken = flightTime;

    ball2Ref.u = 15;
    ball2Ref.theta = (180-alpha2) + inclineAngle;
    ball2Ref.animate = false;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ball2Ref.totalTimeTaken = 2*ball2Ref.u*Math.sin(alpha2*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));

    /*=== visible ===*/
    setRefVisibility([ballRef, v0VecRef, trackParabolicLineRef, trackMaxParabolicLineRef, inclineAngleRef, angleRef],true);
    setRefVisibility([ball2Ref, angle2Ref],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setAngleVisible(true);
    setAngle2Visible(false);
    setInclineVisible(true);
    setTrack2Visible(false);

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

  }

  /*==================================================================*/
  const scene2 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    ball2Ref.current.position.x = startPosition2.x;
    ball2Ref.current.position.y = startPosition2.y;

    v0VecRef.current.rotation.z = 60*Math.PI/180;
    
    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.totalTimeTaken = flightTime;

    ball2Ref.u = 15;
    ball2Ref.theta = (180-alpha2) + inclineAngle;
    ball2Ref.animate = false;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ball2Ref.totalTimeTaken = 2*ball2Ref.u*Math.sin(alpha2*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));

    /*=== visible ===*/
    setRefVisibility([ball2Ref, trackMax2ParabolicLineRef, angle2Ref],true);
    setRefVisibility([ballRef, v0VecRef, trackParabolicLineRef, trackMaxParabolicLineRef, inclineAngleRef, angleRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setCaptionVisible(false);
    setAngleVisible(false);
    setAngle2Visible(true);
    setInclineVisible(true);
    setTrack2Visible(true);

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

  }

  /*==================================================================*/
  const scenePractice = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    ball2Ref.current.position.x = startPosition2.x;
    ball2Ref.current.position.y = startPosition2.y;

    v0VecRef.current.rotation.z = 60*Math.PI/180;
    
    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.totalTimeTaken = flightTime;

    ball2Ref.u = 15;
    ball2Ref.theta = (180-alpha2) + inclineAngle;
    ball2Ref.animate = false;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ball2Ref.totalTimeTaken = 2*ball2Ref.u*Math.sin(alpha2*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));

    /*=== visible ===*/
    setRefVisibility([ballRef, v0VecRef, trackParabolicLineRef, trackMaxParabolicLineRef, inclineAngleRef, angleRef],true);
    setRefVisibility([ball2Ref, angle2Ref],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setAngleVisible(true);
    setAngle2Visible(false);
    setInclineVisible(true);
    setTrack2Visible(false);

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

  }

  /*==================================================================*/
  const launchProjectile = () => {        
    
    ballRef.theta = v_theta;
    ballRef.currentTime = 0;
    ballRef.totalTimeTaken = 2*v_u*Math.sin((v_theta-inclineAngle)*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));
    ballRef.animate = true;
    ballRef.positionIndex = 0;

    ball2Ref.u = 15;
    ball2Ref.theta = (180-alpha2) + inclineAngle;
    ball2Ref.currentTime = 0;
    ball2Ref.totalTimeTaken = 2*ball2Ref.u*Math.sin(alpha2*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));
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
  const onThetaChange = (value) => {
    v_theta = value;
    v0VecRef.current.rotation.z = v_theta*Math.PI/180;
    setToAngle(v_theta);   
  }

  /*==================================================================*/
  const onCaptionsIdxChange = (value) => {
    setCaptionIdx(value);
  }

  /*==================================================================*/
  const setPositionsOfRelated = (u, theta, gravity, time) => {
    
  }

  /*==================================================================*/
  const onV0VectorVisibleChange = (value) => {
    v_v0VectorVisible = value;
    v0VecRef.current.visible = value;
    setV0VectorVisible(value);
  }

  /*==================================================================*/
  const onInclineVisibleChange  = (value) => {
    v_inclineVisible = value;
    inclineRef.current.visible = value;
    setInclineVisible(value);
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
      <Ball ref={ball2Ref} position={startPosition2} scale={ballScale} color={'#85e085'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={v_theta} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.15}></TrackParabolicLines>
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={45-inclineAngle/2 + inclineAngle} ref={trackMaxParabolicLineRef} displacementFactor={displacementFactor} size={0.15} color={'red'}></TrackParabolicLines>
      <TrackParabolicLines visible={track2Visible} startPosition={startPosition2} u={15} theta={(180-alpha2)+inclineAngle} ref={trackMax2ParabolicLineRef} displacementFactor={displacementFactor} size={0.15} color={'green'} yDisplacement={-(startPosition2.y-(floorLevel + floorThickness/2))*displacementFactor}></TrackParabolicLines>

      {/*=== V0 vector ===*/}
      <Arrow2D ref={v0VecRef} visible={v0VectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale} theta={60} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>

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
      <Angle ref={angleRef} visible={angleVisible} origin={[startPosition.x,startPosition.y,startPosition.z-0.001]} hasLabel={true} fromTheta={inclineAngle} toTheta={toAngle} labelDiv={<div style={{fontSize:18}}>&alpha;</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>
      <Angle ref={angle2Ref} visible={angle2Visible} origin={[startPosition2.x,startPosition2.y,startPosition2.z-0.001]} hasLabel={true} fromTheta={inclineAngle+180-(45+inclineAngle/2)} toTheta={inclineAngle+180} labelDiv={<div style={{fontSize:18}}>&alpha;</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>

      {/*=== Incline Angle ===*/}
      <Angle ref={inclineAngleRef} visible={true} origin={[startPosition.x,startPosition.y-ballScale,startPosition.z+0.25+0.001]} hasLabel={true} fromTheta={fromTheta} toTheta={inclineAngle} labelDiv={<div>&beta;</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>

      <Incline ref={inclineRef} visible={inclineVisible} position={[startPosition.x,startPosition.y-ballScale,startPosition.z-0.25]} scale={12}></Incline>

    </>

  );
};

export default Lesson;
