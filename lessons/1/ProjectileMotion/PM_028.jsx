import React, {useState, useEffect, useRef, Suspense} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber'
import {useControls,button } from 'leva';
import {getPosAtTime, getPosAtTimeIncline, getFlightTimeIncline} from './common/UtilityFunctions'
import {MathJaxContext, MathJax} from 'better-react-mathjax'
import {setRefVisibility} from '../../common/Utilities';
import BoxFloor from '../../common/BoxFloor';
import Ball from '../../common/Ball';
import Arrow2D from '../../common/Arrow2D';
import TrackParabolicLines from '../../common/TrackParabolicLines';
import Caption from '../../common/Caption';
import Angle from '../../common/Angle';
import Incline from '../../common/Incline';
import Axis2D from '../../common/Axis2D';
import Dot from '../../common/Dot';

/*=== set for positioning ===*/
const floorLevel = -3;
const floorThickness = 0.5;
let ballScale = 0.3;

/*=== constants ===*/
let startPosition = new THREE.Vector3(-7, floorLevel + floorThickness/2 + ballScale, 0);
const _gravity = 10;
const displacementFactor = 3.5;
const inclineAngle = 25;

/*=== variables ===*/
let v_u = 20;
let v_theta = 60;
let v_time = 0;
let v_v0VectorVisible = false;
let v_xDispVectorVisible = false;
let v_yDispVectorVisible = false;
let v_captionVisible = false;
let v_inclineVisible = true;
let v_axisVisible = true;
let v_gravityVisible = false;
let v_gravityXVisible = false;
let v_gravityYVisible = false;
let v_dot1Visible = false;
let v_dot3Visible = false;

let fromTheta = 0;
let toTheta = 30;
let v0Scale = 2;

let labelDiv = <></>

/*=== time for full flight (no incline) ===*/
const flightTimeFull = 2*v_u*Math.sin(v_theta*Math.PI/180)/_gravity;
const pos1 = getPosAtTime(v_u, v_theta, _gravity, flightTimeFull/2);
const dotPos1 = new THREE.Vector3(startPosition.x+pos1.x/displacementFactor, startPosition.y+pos1.y/displacementFactor, startPosition.z);

/*=== time for flight until incline is hit ===*/
const flightTime = getFlightTimeIncline (v_u, v_theta, _gravity, inclineAngle);
const pos2 = getPosAtTime(v_u, v_theta, _gravity, flightTime/2);
const dotPos2 = new THREE.Vector3(startPosition.x+pos2.x/displacementFactor, startPosition.y+pos2.y/displacementFactor, startPosition.z);

const pos3 = getPosAtTime(v_u, v_theta, _gravity, flightTime);
const dotPos3 = new THREE.Vector3(startPosition.x+pos3.x/displacementFactor, startPosition.y+pos3.y/displacementFactor, startPosition.z);

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            v_{Y}^2 &= {(v_{0}sin\\alpha)}^2 - 2gcos\\beta H \\\\
            0 &= {(v_{0}sin\\alpha)}^2 - 2gcos\\beta H \\\\
            H &= \\frac{{(v_{0}sin\\alpha)}^2}{2gcos\\beta}
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 470, captionPosition: [4,2,0]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            v_{Y} &= v_{0}sin\\alpha - gcos\\beta t \\\\
            0 &= v_{0}sin\\alpha - gcos\\beta t \\\\
            t &= \\frac{v_{0}sin\\alpha}{gcos\\beta}
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 300, captionPosition: [4,2,0]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            R' &= v_{0}cos(\\alpha+\\beta) t  \\\\
            Rcos\\beta &= v_{0}cos(\\alpha+\\beta) \\frac{2v_{0}sin\\alpha}{gcos\\beta} \\\\
            R &= \\frac{2v_{0}^2sin\\alpha cos(\\alpha+\\beta)}{g cos^2\\beta}
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 400, captionPosition: [2,2,0]
  },

]


function Lesson (props) {

  const [xDispVectorVisible, setXDispVectorVisible] = useState(false);  
  const [yDispVectorVisible, setYDispVectorVisible] = useState(false);  
  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [captionVisible, setCaptionVisible] = useState(false);  
  const [angleVisible, setAngleVisible] = useState(true);
  const [inclineVisible, setInclineVisible] = useState(true);
  const [axisVisible, setAxisVisible] = useState(true);
  const [gravityVisible, setGravityVisible] = useState(true);
  const [gravityXVisible, setGravityXVisible] = useState(true);
  const [gravityYVisible, setGravityYVisible] = useState(true);
  const [toAngle, setToAngle] = useState(60);
  const [xScale, setXScale] = useState(1);
  const [yScale, setYScale] = useState(1);
  const [captionIdx, setCaptionIdx] = useState(1);  
  const [dot1Visible, setDot1Visible] = useState(true);  
  const [dot3Visible, setDot3Visible] = useState(true);  

  const ballRef = useRef();
  const xDispVecRef = useRef();
  const yDispVecRef = useRef();
  const v0VecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const angleRef = useRef();
  const inclineRef = useRef();
  const axisRef = useRef();
  const inclineAngleRef = useRef();
  const gravityRef = useRef();
  const gravityXRef = useRef();
  const gravityYRef = useRef();
  const dot1Ref = useRef();
  const dot2Ref = useRef();
  const dot3Ref = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: 0, max: flightTime, step: 0.01, onChange: (value) => onTimeChange(value)},
    "caption index": {
      value: 1, options: [1,2,3], onChange: (value) => onCaptionsIdxChange(value), render: () => props.mode === 1},    
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "v0 vec": {value: v_v0VectorVisible, onChange: (value) => onV0VectorVisibleChange(value), render: () => props.mode === 1},
    "x": {value: v_xDispVectorVisible, onChange: (value) => onXDispVectorVisibleChange(value), render: () => props.mode === 1},
    "y": {value: v_yDispVectorVisible, onChange: (value) => onYDispVectorVisibleChange(value), render: () => props.mode === 1},
    "incline": {value: v_inclineVisible, onChange: (value) => onInclineVisibleChange(value), render: () => props.mode === 1},
    "axis": {value: v_axisVisible, onChange: (value) => onAxisVisibleChange(value), render: () => props.mode === 1},
    "gravity": {value: v_gravityVisible, onChange: (value) => onGravityVisibleChange(value), render: () => props.mode === 1},
    "grav X": {value: v_gravityXVisible, onChange: (value) => onGravityXVisibleChange(value), render: () => props.mode === 1},
    "grav Y": {value: v_gravityYVisible, onChange: (value) => onGravityYVisibleChange(value), render: () => props.mode === 1},
    "pt A": {value: v_dot1Visible, onChange: (value) => onDot1VisibleChange(value), render: () => props.mode === 1},
    "pt C": {value: v_dot3Visible, onChange: (value) => onDot3VisibleChange(value), render: () => props.mode === 1},
    "caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1},
  });

  // leva -- scenes
  const sceneConfig = (props.mode === 1) ? 
  { 
    "scene_1": button(() => {scene1()}),
    "axis rotate": button(() => {axisRotate()}),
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

      const pos = getPosAtTime (ballRef.u, ballRef.theta, _gravity, ballRef.currentTime);

      ballRef.current.position.x = startPosition.x + pos.x/displacementFactor;
      ballRef.current.position.y = startPosition.y + pos.y/displacementFactor;
  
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
    ballRef.totalTimeTaken = flightTime;

    labelDiv = <div>x</div>;

    /*=== visible ===*/
    setRefVisibility([ballRef, v0VecRef, trackParabolicLineRef, inclineAngleRef, dot1Ref, dot2Ref],true);
    setRefVisibility([xDispVecRef, yDispVecRef, axisRef, gravityRef, gravityXRef, gravityYRef, dot3Ref],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setXDispVectorVisible(false);
    setYDispVectorVisible(false);
    setAngleVisible(true);
    setInclineVisible(true);
    setAxisVisible(false);
    setGravityVisible(false);
    setGravityXVisible(false);
    setGravityYVisible(false);
    setDot1Visible(true);
    setDot3Visible(false);

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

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
    ballRef.totalTimeTaken = flightTime;

    labelDiv = <div>x</div>;

    /*=== visible ===*/
    setRefVisibility([ballRef, v0VecRef, trackParabolicLineRef, inclineAngleRef, xDispVecRef, yDispVecRef],true);
    setRefVisibility([axisRef, gravityRef, gravityXRef, gravityYRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setXDispVectorVisible(true);
    setYDispVectorVisible(true);
    setAngleVisible(true);
    setInclineVisible(true);
    setAxisVisible(false);
    setGravityVisible(false);
    setGravityXVisible(false);
    setGravityYVisible(false);

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

  }

  /*==================================================================*/
  const launchProjectile = () => {        
    ballRef.currentTime = 0;
    ballRef.totalTimeTaken = flightTime;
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
  const onDot1VisibleChange = (value) => {
    v_dot1Visible = value;
    dot1Ref.current.visible = value;
    setDot1Visible(value);
  }

  /*==================================================================*/
  const onDot3VisibleChange = (value) => {
    v_dot3Visible = value;
    dot3Ref.current.visible = value;
    setDot3Visible(value);
  }

  /*==================================================================*/
  const onCaptionsIdxChange = (value) => {
    setCaptionIdx(value);
  }  

  /*==================================================================*/
  const setPositionsOfRelated = (u, theta, gravity, time) => {

    const pos = getPosAtTimeIncline(u, theta, gravity, time, inclineAngle);
    const xDisp = pos.x;
    const yDisp = pos.y;

    yDispVecRef.current.position.x = startPosition.x + (xDisp+1)*Math.cos(inclineAngle*Math.PI/180)/displacementFactor;
    yDispVecRef.current.position.y = startPosition.y + (xDisp+1)*Math.sin(inclineAngle*Math.PI/180)/displacementFactor;
    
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
  const onInclineVisibleChange  = (value) => {
    v_inclineVisible = value;
    inclineRef.current.visible = value;
    setInclineVisible(value);
  }

  /*==================================================================*/
  const onAxisVisibleChange  = (value) => {
    v_axisVisible = value;
    axisRef.current.visible = value;
    setAxisVisible(value);
  }

  /*==================================================================*/
  const onGravityVisibleChange  = (value) => {
    v_gravityVisible = value;
    gravityRef.current.visible = value;
    setGravityVisible(value);
  }

  /*==================================================================*/
  const onGravityXVisibleChange  = (value) => {
    v_gravityXVisible = value;
    gravityXRef.current.visible = value;
    setGravityXVisible(value);
  }

  /*==================================================================*/
  const onGravityYVisibleChange  = (value) => {
    v_gravityYVisible = value;
    gravityYRef.current.visible = value;
    setGravityYVisible(value);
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
  const axisRotate = () => {
    if (axisRef.current.rotation.z === 0) {
      axisRef.current.rotation.z = inclineAngle*Math.PI/180;
      axisRef.current.position.z = 0;
    } else {
      axisRef.current.rotation.z = 0;
      axisRef.current.position.z = 0.30;
    }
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
      <Arrow2D ref={xDispVecRef} visible={xDispVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,0]} scale={xScale} theta={inclineAngle} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,-90]} labelDiv={labelDiv}> </Arrow2D>

      {/*=== Y Displacement vector ===*/}
      <Arrow2D ref={yDispVecRef} visible={yDispVectorVisible} opacity={0.9} origin={[startPosition.x-0.5,startPosition.y,startPosition.z]} scale={yScale} theta={inclineAngle+90} color={'#99ff33'} hasLabel={true} labelRTheta={[0.3,-90]} labelDiv={<div>y</div>}> </Arrow2D>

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

      {/*=== Incline Angle ===*/}
      <Angle ref={inclineAngleRef} visible={true} origin={[startPosition.x,startPosition.y-ballScale,startPosition.z+0.25+0.001]} hasLabel={true} fromTheta={fromTheta} toTheta={inclineAngle} labelDiv={<div>&beta;</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>

      <Incline ref={inclineRef} visible={inclineVisible} position={[startPosition.x,startPosition.y-ballScale,startPosition.z-0.25]} scale={10}></Incline>

      {/*=== Axis ===*/}
      <Axis2D ref={axisRef} visible={axisVisible} origin={[startPosition.x,startPosition.y,startPosition.z-0.001]} scale={3} theta={25}></Axis2D>

      {/*=== Gravity vector ===*/}
      <Arrow2D ref={gravityRef} visible={gravityVisible} opacity={0.5} origin={[0,4,0]} scale={1.5} theta={270} color={'#ff6600'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>g</div>}> </Arrow2D>
      <Arrow2D ref={gravityXRef} visible={gravityXVisible} opacity={0.9} origin={[0,4,0]} scale={1.5*Math.sin(inclineAngle*Math.PI/180)} theta={270+inclineAngle-90} color={'#ff80ff'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>gsin(&beta;)</div>}> </Arrow2D>
      <Arrow2D ref={gravityYRef} visible={gravityYVisible} opacity={0.9} origin={[0,4,0]} scale={1.5*Math.cos(inclineAngle*Math.PI/180)} theta={270+inclineAngle} color={'#ff80ff'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>gcos(&beta;)</div>}> </Arrow2D>

      <Dot ref={dot1Ref} visible={dot1Visible} position={dotPos1} color={'#ff80ff'} hasLabel={true} /*labelRTheta={[0.8,0]}*/ labelDiv={<div>A</div>}> </Dot>
      <Dot ref={dot2Ref} visible={true} position={dotPos2} color={'red'} hasLabel={true} /*labelRTheta={[0.8,0]}*/ labelDiv={<div>B</div>}> </Dot>
      <Dot ref={dot3Ref} visible={dot3Visible} position={dotPos3} color={'#4ddbff'} hasLabel={true} /*labelRTheta={[0.8,0]}*/ labelDiv={<div>C</div>}> </Dot>

    </>

  );
};

export default Lesson;
