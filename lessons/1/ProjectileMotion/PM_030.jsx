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
import Dot from '../../common/Dot';
import Axis2D from '../../common/Axis2D';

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
let v_u = 15;
let v_theta = (180 - alpha2) + inclineAngle;
let v_time = 0;
let v_v0VectorVisible = false;
let v_captionVisible = false;
let v_inclineVisible = true;
let v_xDispVectorVisible = false;
let v_yDispVectorVisible = false;
let v_dotVisible = false;
let v_axisVisible = true;

let fromTheta = 0;
let v0Scale = 2;

let angleLabel = <div style={{fontSize:18}}>&alpha;</div>;

/*=== time for flight until incline is hit ===*/
const flightTime = getFlightTimeIncline (v_u, v_theta, _gravity, inclineAngle);
const pos2 = getPosAtTime(v_u, v_theta, _gravity, flightTime/2);
const dotPos = new THREE.Vector3(startPosition2.x+pos2.x/displacementFactor, startPosition2.y+pos2.y/displacementFactor, startPosition2.z);

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            t &= \\frac{2v_{0}sin(\\textcolor{red}{180-\\alpha})}{gcos\\beta} \\\\
            &= \\frac{2v_{0}sin\\alpha}{gcos\\beta}
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 300, captionPosition: [4,-2,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            R &= \\frac{2v_{0}^2sin(\\textcolor{red}{180-\\alpha}) cos(\\textcolor{red}{180-\\alpha}+\\beta)}{g cos^2\\beta} \\\\
            &= \\frac{2v_{0}^2sin\\alpha cos(\\textcolor{red}{180-\\alpha}+\\beta)}{g cos^2\\beta}
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 300, captionPosition: [4,-2,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            H &= \\frac{{(v_{0}sin(\\textcolor{red}{180-\\alpha}))}^2}{2gcos\\beta} \\\\
            &= \\frac{{(v_{0}sin\\alpha)}^2}{2gcos\\beta}
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 300, captionPosition: [4,-2,0.03]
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
  const [xDispVectorVisible, setXDispVectorVisible] = useState(false);  
  const [yDispVectorVisible, setYDispVectorVisible] = useState(false);  
  const [xScale, setXScale] = useState(1);
  const [yScale, setYScale] = useState(1);
  const [dotVisible, setDotVisible] = useState(false);  
  const [axisVisible, setAxisVisible] = useState(true);

  const ballRef = useRef();
  const v0VecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const angleRef = useRef();
  const angle2Ref = useRef();
  const inclineRef = useRef();
  const inclineAngleRef = useRef();
  const xDispVecRef = useRef();
  const yDispVecRef = useRef();
  const dotRef = useRef();
  const axisRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: 0, max: flightTime, step: 0.01, onChange: (value) => onTimeChange(value)},
    angle: {value: v_theta, min: 60, max: 180-alpha2, step: 1, onChange: (value) => onThetaChange(value), render: () => props.mode === 1},
    "caption index": {
      value: 1, options: [1,2,3], onChange: (value) => onCaptionsIdxChange(value), render: () => props.mode === 1},    
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "v0 vec": {value: v_v0VectorVisible, onChange: (value) => onV0VectorVisibleChange(value), render: () => props.mode === 1},
    "incline": {value: v_inclineVisible, onChange: (value) => onInclineVisibleChange(value), render: () => props.mode === 1},
    "caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1},
    "x": {value: v_xDispVectorVisible, onChange: (value) => onXDispVectorVisibleChange(value), render: () => props.mode === 1},
    "y": {value: v_yDispVectorVisible, onChange: (value) => onYDispVectorVisibleChange(value), render: () => props.mode === 1},
    "pt B": {value: v_dotVisible, onChange: (value) => onDotVisibleChange(value), render: () => props.mode === 1},
    "axis": {value: v_axisVisible, onChange: (value) => onAxisVisibleChange(value), render: () => props.mode === 1},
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

      const pos = getPosAtTime (ballRef.u, ballRef.theta, _gravity, ballRef.currentTime);

      ballRef.current.position.x = startPosition2.x + pos.x/displacementFactor;
      ballRef.current.position.y = startPosition2.y + pos.y/displacementFactor;

    }

  },[]);  


  /*==================================================================*/
  const scene1 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition2.x;
    ballRef.current.position.y = startPosition2.y;

    v0VecRef.current.rotation.z = ((180-alpha2) + inclineAngle)*Math.PI/180;
    
    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = (180-alpha2) + inclineAngle;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ballRef.totalTimeTaken = 2*ballRef.u*Math.sin(alpha2*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));

    angleLabel = <div style={{fontSize:18}}>&alpha;</div>;

    /*=== visible ===*/
    setRefVisibility([ballRef, v0VecRef, trackParabolicLineRef, inclineAngleRef, angleRef],true);
    setRefVisibility([angle2Ref, xDispVecRef, yDispVecRef, dotRef, axisRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setXDispVectorVisible(false);
    setYDispVectorVisible(false);
    setCaptionVisible(false);
    setAngleVisible(true);
    setAngle2Visible(false);
    setInclineVisible(true);
    setDotVisible(false);
    setAxisVisible(false);

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

  }

  /*==================================================================*/
  const scene2 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition2.x;
    ballRef.current.position.y = startPosition2.y;

    v0VecRef.current.rotation.z = ((180-alpha2) + inclineAngle)*Math.PI/180;
    
    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = (180-alpha2) + inclineAngle;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ballRef.totalTimeTaken = 2*ballRef.u*Math.sin(alpha2*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));

    angleLabel = <div style={{fontSize:18, width: 50}}>180-&alpha;</div>;

    /*=== visible ===*/
    setRefVisibility([ballRef, v0VecRef, trackParabolicLineRef, inclineAngleRef, angleRef, angle2Ref],true);
    setRefVisibility([xDispVecRef, yDispVecRef, dotRef, axisRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setXDispVectorVisible(false);
    setYDispVectorVisible(false);
    setCaptionVisible(false);
    setAngleVisible(true);
    setAngle2Visible(true);
    setInclineVisible(true);
    setDotVisible(false);
    setAxisVisible(false);

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

  }

  /*==================================================================*/
  const scenePractice = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition2.x;
    ballRef.current.position.y = startPosition2.y;

    v0VecRef.current.rotation.z = ((180-alpha2) + inclineAngle)*Math.PI/180;
    
    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = (180-alpha2) + inclineAngle;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ballRef.totalTimeTaken = 2*ballRef.u*Math.sin(alpha2*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));

    angleLabel = <div style={{fontSize:18, width: 50}}>180-&alpha;</div>;

    /*=== visible ===*/
    setRefVisibility([ballRef, v0VecRef, trackParabolicLineRef, inclineAngleRef, angleRef, angle2Ref, xDispVecRef, yDispVecRef, dotRef],true);
    setRefVisibility([axisRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setXDispVectorVisible(true);
    setYDispVectorVisible(true);
    setCaptionVisible(false);
    setAngleVisible(true);
    setAngle2Visible(true);
    setInclineVisible(true);
    setDotVisible(true);
    setAxisVisible(false);

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

  }

  /*==================================================================*/
  const launchProjectile = () => {        

    ballRef.current.position.x = startPosition2.x;
    ballRef.current.position.y = startPosition2.y;

    ballRef.u = v_u;
    ballRef.theta = (180-alpha2) + inclineAngle;
    ballRef.animate = true;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ballRef.totalTimeTaken = 2*ballRef.u*Math.sin(alpha2*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));

  }

  /*==================================================================*/
  const onTimeChange = (value) => {
    v_time = value;
    ballRef.time = v_time;
    const pos = getPosAtTime (v_u, v_theta, _gravity, v_time);

    ballRef.current.position.x = startPosition2.x + pos.x/displacementFactor;
    ballRef.current.position.y = startPosition2.y + pos.y/displacementFactor;

    setPositionsOfRelated(v_u, v_theta, _gravity, v_time);  
  }

  /*==================================================================*/
  const onThetaChange = (value) => {
    v_theta = value + inclineAngle;
    v0VecRef.current.rotation.z = v_theta*Math.PI/180;
    setToAngle(v_theta);   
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

    yDispVecRef.current.position.x = startPosition2.x + (xDisp+1)*Math.cos(inclineAngle*Math.PI/180)/displacementFactor;
    yDispVecRef.current.position.y = startPosition2.y + (xDisp+1)*Math.sin(inclineAngle*Math.PI/180)/displacementFactor;
    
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
  const onDotVisibleChange = (value) => {
    v_dotVisible = value;
    dotRef.current.visible = value;
    setDotVisible(value);
  }

  /*==================================================================*/
  const onAxisVisibleChange  = (value) => {
    v_axisVisible = value;
    axisRef.current.visible = value;
    setAxisVisible(value);
  }

  return (
    <>
      <BoxFloor ></BoxFloor>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} position={startPosition2} scale={ballScale} color={'#85e085'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition2} u={v_u} theta={v_theta} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.15} yDisplacement={-(startPosition2.y-(floorLevel + floorThickness/2))*displacementFactor}></TrackParabolicLines>

      {/*=== V0 vector ===*/}
      <Arrow2D ref={v0VecRef} visible={v0VectorVisible} opacity={0.9} origin={[startPosition2.x,startPosition2.y,startPosition2.z]} scale={v0Scale} theta={60} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>

      {/*=== X Displacement vector ===*/}
      <Arrow2D ref={xDispVecRef} visible={xDispVectorVisible} opacity={0.9} origin={[startPosition2.x,startPosition2.y,0]} scale={xScale} theta={inclineAngle} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,-90]} labelDiv={<div>x</div>}> </Arrow2D>

      {/*=== Y Displacement vector ===*/}
      <Arrow2D ref={yDispVecRef} visible={yDispVectorVisible} opacity={0.9} origin={[startPosition2.x-0.5,startPosition2.y,startPosition2.z]} scale={yScale} theta={inclineAngle+90} color={'#99ff33'} hasLabel={true} labelRTheta={[0.3,-90]} labelDiv={<div>y</div>}> </Arrow2D>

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
      <Angle ref={angleRef} visible={angleVisible} origin={[startPosition2.x,startPosition2.y,startPosition2.z-0.001]} hasLabel={true} fromTheta={inclineAngle} toTheta={v_theta} labelDiv={angleLabel} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>
      <Angle ref={angle2Ref} visible={angle2Visible} origin={[startPosition2.x,startPosition2.y,startPosition2.z-0.001]} hasLabel={true} fromTheta={v_theta} toTheta={inclineAngle+180} labelDiv={<div style={{fontSize:18}}>&alpha;</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}} color={'#ffaa00'}> </Angle>

      {/*=== Incline Angle ===*/}
      <Angle ref={inclineAngleRef} visible={true} origin={[startPosition.x,startPosition.y-ballScale,startPosition.z+0.25+0.001]} hasLabel={true} fromTheta={fromTheta} toTheta={inclineAngle} labelDiv={<div>&beta;</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>

      <Incline ref={inclineRef} visible={inclineVisible} position={[startPosition.x,startPosition.y-ballScale,startPosition.z-0.25]} scale={12}></Incline>

      <Dot ref={dotRef} visible={dotVisible} position={dotPos} color={'red'} hasLabel={true} /*labelRTheta={[0.8,0]}*/ labelDiv={<div>B</div>}> </Dot>

      {/*=== Axis ===*/}
      <Axis2D ref={axisRef} visible={axisVisible} origin={[startPosition2.x,startPosition2.y,startPosition2.z-0.001]} scale={3} theta={inclineAngle}></Axis2D>

    </>

  );
};

export default Lesson;
