import React, {useState, useEffect, useRef, Suspense} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber'
import {useControls,button } from 'leva';
import {getPosAtTime, getPosAtTimeIncline, getFlightTimeIncline} from './common/UtilityFunctions'
import {MathJaxContext, MathJax} from 'better-react-mathjax'
import {setRefVisibility, angleBetweenPoints2D} from '../../common/Utilities';
import BoxFloor from '../../common/BoxFloor';
import Ball from '../../common/Ball';
import Arrow2D from '../../common/Arrow2D';
import TrackParabolicLines from '../../common/TrackParabolicLines';
import Caption from '../../common/Caption';
import Angle from '../../common/Angle';
import Incline from '../../common/Incline';
import LineDashed from '../../common/LineDashed';

/*=== set for positioning ===*/
const floorLevel = -3;
const floorThickness = 0.5;
let ballScale = 0.3;

/*=== constants ===*/
let startPosition = new THREE.Vector3(-7, floorLevel + floorThickness/2 + ballScale, 0);
const _gravity = 10;
const displacementFactor = 3.5;
const inclineAngle = 25;
const ballSeparation = 9;
const startPosition2 = new THREE.Vector3(startPosition.x + ballSeparation*Math.cos(inclineAngle*Math.PI/180), startPosition.y + ballSeparation*Math.sin(inclineAngle*Math.PI/180), startPosition.z);
const alpha2 = 90;

/*=== variables ===*/
let v_u = 15;
let v_theta = (180 - alpha2) + inclineAngle;
let v_time = 0;
let v_captionVisible = false;
let v_gravityVisible = false;
let v_gravityXVisible = false;
let v_gravityYVisible = false;
let v_vxVectorVisible = false;
let v_xDispVectorVisible = false;
let v_dashedLineVisible = false;

let fromTheta = 0;
let v0Scale = 2;

/*=== time for flight until incline is hit ===*/
const flightTime = getFlightTimeIncline (v_u, v_theta, _gravity, inclineAngle);

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            x - x_{0} &= v_{0}cos\\alpha t - \\frac{1}{2} gsin\\beta t^2 \\\\
            x - 0 &= v_{0}cos\\alpha t - \\frac{1}{2} gsin\\beta t^2 ...(1)
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 300, captionPosition: [4,-2,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            x - x_{0} &= ut - \\frac{1}{2} gsin\\beta t^2 \\\\
            x - 0 &= 0 - \\frac{1}{2} gsin\\beta t^2 ...(2)
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 300, captionPosition: [4,-2,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            x - 0 &= v_{0}cos\\alpha t - \\frac{1}{2} gsin\\beta t^2 ...(1)   \\\\
            x - 0 &= 0 - \\frac{1}{2} gsin\\beta t^2 ...(2)
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 300, captionPosition: [4,-2,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            (v_{0} cos\\alpha) t = 0 \\\\
            cos\\alpha = 0 \\\\
            \\alpha = 90^\\circ
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 300, captionPosition: [4,-2,0.03]
  },

]


function Lesson (props) {

  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [captionVisible, setCaptionVisible] = useState(false);  
  const [angle2Visible, setAngle2Visible] = useState(true);
  const [captionIdx, setCaptionIdx] = useState(1);  
  const [gravityVisible, setGravityVisible] = useState(true);
  const [gravityXVisible, setGravityXVisible] = useState(true);
  const [gravityYVisible, setGravityYVisible] = useState(true);
  const [vxVectorVisible, setVxVectorVisible] = useState(false);  
  const [xDispVectorVisible, setXDispVectorVisible] = useState(false);  
  const [xScale, setXScale] = useState(1);
  const [lineDashedVisible, setlineDashedVisible] = useState(true);
  const [ballVisible, setBallVisible] = useState(true);
  const [ball2Visible, setBall2Visible] = useState(true);

  const ball2Ref = useRef();
  const ballRef = useRef();
  const v0VecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const angle2Ref = useRef();
  const inclineAngleRef = useRef();
  const gravityRef = useRef();
  const gravityXRef = useRef();
  const gravityYRef = useRef();
  const vxVecRef = useRef();
  const xDispVecRef = useRef();
  const lineDashedRef = useRef();
  const inclineRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: 0, max: flightTime, step: 0.01, onChange: (value) => onTimeChange(value)},
    speed: {value: v_u, min: 10, max: 17, step: 0.01, onChange: (value) => onSpeedChange(value)},
    "caption index": {
      value: 1, options: [1,2,3,4], onChange: (value) => onCaptionsIdxChange(value), render: () => props.mode === 1},    
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1},
    "gravity": {value: v_gravityVisible, onChange: (value) => onGravityVisibleChange(value), render: () => props.mode === 1},
    "grav X": {value: v_gravityXVisible, onChange: (value) => onGravityXVisibleChange(value), render: () => props.mode === 1},
    "grav Y": {value: v_gravityYVisible, onChange: (value) => onGravityYVisibleChange(value), render: () => props.mode === 1},
    "vx vec": {value: v_vxVectorVisible, onChange: (value) => onVxVectorVisibleChange(value), render: () => props.mode === 1},
    "x": {value: v_xDispVectorVisible, onChange: (value) => onXDispVectorVisibleChange(value), render: () => props.mode === 1},
    "ref Line": {value: v_dashedLineVisible, onChange: (value) => onDashedLineVisibleChange(value), render: () => props.mode === 1},
    "ball": {value: ballVisible, onChange: (value) => onBallVisibleChange(value), render: () => props.mode === 1},
    "ball 2": {value: ball2Visible, onChange: (value) => onBall2VisibleChange(value), render: () => props.mode === 1},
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

      const dispIncline = 0.5*(_gravity*Math.sin(inclineAngle*Math.PI/180))*ballRef.currentTime*ballRef.currentTime/displacementFactor;
      ballRef.current.position.y = startPosition2.y - dispIncline*Math.sin(inclineAngle*Math.PI/180);      
      ballRef.current.position.x = startPosition2.x - dispIncline*Math.cos(inclineAngle*Math.PI/180);      
  
    }
    
    const ball2Animate = (ball2Ref.currentTime<=ball2Ref.totalTimeTaken) ? true : false;
    if (!ball2Animate) {ball2Ref.animate = false}
    if (ball2Animate) {ball2Ref.currentTime += delta} 
    if (ball2Ref.current && ball2Animate && ball2Ref.animate) {

      let pos = getPosAtTime (ball2Ref.u, ball2Ref.theta, _gravity, ball2Ref.currentTime);
      ball2Ref.current.position.x = startPosition2.x + pos.x/displacementFactor;
      ball2Ref.current.position.y = startPosition2.y + pos.y/displacementFactor;
        
      /*=== set positions of vel vector, angles ===*/
      setPositionsOfRelated(v_u, v_theta, _gravity, ball2Ref.currentTime);

    }

  },[]);  


  /*==================================================================*/
  const scene1 = () => {

    /*=== position ===*/

    ballRef.current.position.x = startPosition2.x;
    ballRef.current.position.y = startPosition2.y;

    ball2Ref.current.position.x = startPosition2.x;
    ball2Ref.current.position.y = startPosition2.y;

    v0VecRef.current.rotation.z = ((180-alpha2) + inclineAngle)*Math.PI/180;
    
    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;

    /*=== animation params ===*/
    ballRef.u = 0;
    ballRef.theta = 180 + inclineAngle;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ballRef.totalTimeTaken = 2*v_u*Math.sin(alpha2*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));

    ball2Ref.u = v_u;
    ball2Ref.theta = (180-alpha2) + inclineAngle;
    ball2Ref.animate = false;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ball2Ref.totalTimeTaken = 2*ball2Ref.u*Math.sin(alpha2*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));

    /*=== visible ===*/
    setRefVisibility([ballRef, ball2Ref, v0VecRef, trackParabolicLineRef, inclineAngleRef, angle2Ref],true);
    setRefVisibility([gravityRef, gravityXRef, gravityYRef, vxVecRef, xDispVecRef, lineDashedRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setGravityVisible(false);
    setGravityXVisible(false);
    setGravityYVisible(false);
    setVxVectorVisible(false);
    setXDispVectorVisible(false);
    setlineDashedVisible(false);

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

  }

  /*==================================================================*/
  const scenePractice = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    ball2Ref.current.position.x = startPosition2.x;
    ball2Ref.current.position.y = startPosition2.y;

    v0VecRef.current.rotation.z = ((180-alpha2) + inclineAngle)*Math.PI/180;
    
    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = alpha2 + inclineAngle;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(startPosition.x, startPosition.y, startPosition.z);
    ballRef.totalTimeTaken = 2*ballRef.u*Math.sin(alpha2*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));

    ball2Ref.u = v_u;
    ball2Ref.theta = (180-alpha2) + inclineAngle;
    ball2Ref.animate = false;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ball2Ref.totalTimeTaken = 2*ball2Ref.u*Math.sin(alpha2*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));

    /*=== visible ===*/
    setRefVisibility([ballRef, ball2Ref, v0VecRef, trackParabolicLineRef, inclineAngleRef, angle2Ref],true);
    setRefVisibility([gravityRef, gravityXRef, gravityYRef, vxVecRef, xDispVecRef, lineDashedRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setGravityVisible(false);
    setGravityXVisible(false);
    setGravityYVisible(false);
    setVxVectorVisible(false);
    setXDispVectorVisible(false);
    setlineDashedVisible(false);

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

  }

  /*==================================================================*/
  const launchProjectile = () => {        

    ballRef.current.position.x = startPosition2.x;
    ballRef.current.position.y = startPosition2.y;

    ball2Ref.current.position.x = startPosition2.x;
    ball2Ref.current.position.y = startPosition2.y;

    ballRef.u = 0;
    ballRef.theta = 180 + inclineAngle;
    ballRef.animate = true;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ballRef.totalTimeTaken = 2*v_u*Math.sin(alpha2*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));

    ball2Ref.u = v_u;
    ball2Ref.theta = (180-alpha2) + inclineAngle;
    ball2Ref.animate = true;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ball2Ref.totalTimeTaken = 2*ball2Ref.u*Math.sin(alpha2*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));

  }

  /*==================================================================*/
  const onTimeChange = (value) => {
    v_time = value;
    ballRef.time = v_time;
    ball2Ref.time = v_time;

    const dispIncline = 0.5*(_gravity*Math.sin(inclineAngle*Math.PI/180))*v_time*v_time/displacementFactor;
    ballRef.current.position.y = startPosition2.y - dispIncline*Math.sin(inclineAngle*Math.PI/180);      
    ballRef.current.position.x = startPosition2.x - dispIncline*Math.cos(inclineAngle*Math.PI/180);      

    let pos = getPosAtTime (v_u, v_theta, _gravity, v_time);
    ball2Ref.current.position.x = startPosition2.x + pos.x/displacementFactor;
    ball2Ref.current.position.y = startPosition2.y + pos.y/displacementFactor;

    setPositionsOfRelated(v_u, v_theta, _gravity, v_time);  
  }

  /*==================================================================*/
  const onSpeedChange = (value) => {
    v_u = value;
    ballRef.u = 0;
    ball2Ref.u = v_u;
  }

  /*==================================================================*/
  const onCaptionsIdxChange = (value) => {
    setCaptionIdx(value);
  }

  /*==================================================================*/
  const setPositionsOfRelated = (u, theta, gravity, time) => {
    const pos = getPosAtTimeIncline(u, theta, gravity, time, inclineAngle);
    const xDisp = pos.x;
    
    setXScale(xDisp / displacementFactor);

    const currentPos1 = new THREE.Vector3(ballRef.current.position.x,ballRef.current.position.y,ballRef.current.position.z);
    const currentPos2 = new THREE.Vector3(ball2Ref.current.position.x,ball2Ref.current.position.y,ball2Ref.current.position.z);

    const distance = currentPos1.distanceTo(currentPos2);
    const angle = angleBetweenPoints2D(currentPos1, currentPos2);

    lineDashedRef.current.position.x = ballRef.current.position.x;
    lineDashedRef.current.position.y = ballRef.current.position.y;
    lineDashedRef.current.scale.x = Math.abs(distance);    
    lineDashedRef.current.rotation.z = angle * Math.PI/180;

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
  const onVxVectorVisibleChange = (value) => {
    v_vxVectorVisible = value;
    vxVecRef.current.visible = value;
    setVxVectorVisible(value);
  }

  /*==================================================================*/
  const onXDispVectorVisibleChange  = (value) => {
    v_xDispVectorVisible = value;
    xDispVecRef.current.visible = value;
    setXDispVectorVisible(value);
  }

  /*==================================================================*/
  const onDashedLineVisibleChange = (value) => {
    v_dashedLineVisible = value;
    lineDashedRef.current.visible = value;
    setlineDashedVisible(value);
  }

  /*==================================================================*/
  const onBallVisibleChange = (value) => {
    setBallVisible(value);
  }

  /*==================================================================*/
  const onBall2VisibleChange = (value) => {
    setBall2Visible(value);
  }

  return (
    <>
      <BoxFloor ></BoxFloor>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} visible={ballVisible} position={startPosition2} scale={ballScale} color={'#ff3333'} ></Ball>
      <Ball ref={ball2Ref} visible={ball2Visible} position={startPosition2} scale={ballScale} color={'#85e085'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition2} u={v_u} theta={v_theta} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.15} yDisplacement={-(startPosition2.y-(floorLevel + floorThickness/2))*displacementFactor}></TrackParabolicLines>

      {/*=== V0 vector ===*/}
      <Arrow2D ref={v0VecRef} visible={true} opacity={0.9} origin={[startPosition2.x,startPosition2.y,startPosition2.z]} scale={v0Scale} theta={60} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>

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
      <Angle ref={angle2Ref} visible={angle2Visible} origin={[startPosition2.x,startPosition2.y,startPosition2.z-0.001]} hasLabel={true} fromTheta={v_theta} toTheta={inclineAngle+180} labelDiv={<div style={{fontSize:18}}>&alpha;</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}} color={'#ffaa00'}> </Angle>

      {/*=== Incline Angle ===*/}
      <Angle ref={inclineAngleRef} visible={true} origin={[startPosition.x,startPosition.y-ballScale,startPosition.z+0.25+0.001]} hasLabel={true} fromTheta={fromTheta} toTheta={inclineAngle} labelDiv={<div>&beta;</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>

      <Incline ref={inclineRef} visible={true} position={[startPosition.x,startPosition.y-ballScale,startPosition.z-0.25]} scale={12}></Incline>

      {/*=== X Displacement vector ===*/}
      <Arrow2D ref={xDispVecRef} visible={xDispVectorVisible} opacity={0.9} origin={[startPosition2.x,startPosition2.y,0]} scale={xScale} theta={inclineAngle} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,-90]} labelDiv={<div>x</div>}> </Arrow2D>

      {/*=== Gravity vector ===*/}
      <Arrow2D ref={gravityRef} visible={gravityVisible} opacity={0.5} origin={[3,4,0]} scale={1.5} theta={270} color={'#ff6600'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>g</div>}> </Arrow2D>
      <Arrow2D ref={gravityXRef} visible={gravityXVisible} opacity={0.9} origin={[3,4,0]} scale={1.5*Math.sin(inclineAngle*Math.PI/180)} theta={270+inclineAngle-90} color={'#ff80ff'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>gsin(&beta;)</div>}> </Arrow2D>
      <Arrow2D ref={gravityYRef} visible={gravityYVisible} opacity={0.9} origin={[3,4,0]} scale={1.5*Math.cos(inclineAngle*Math.PI/180)} theta={270+inclineAngle} color={'#ff80ff'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>gcos(&beta;)</div>}> </Arrow2D>

      {/*=== Vx & Vy vectors ===*/}
      <Arrow2D ref={vxVecRef} visible={vxVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale*Math.cos(inclineAngle*Math.PI/180)} theta={180+inclineAngle} color={'#cc66ff'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>v<sub>0x</sub></div>}> </Arrow2D>

      {/*=== Dashed line for reference line connecting ball to cart ===*/}
      <LineDashed ref={lineDashedRef} visible={lineDashedVisible} opacity={0.9} origin={[startPosition2.x,startPosition2.y,startPosition2.z]} scale={1} angle={270} color={'#66ffcc'} hasLabel={false} > </LineDashed>

    </>

  );
};

export default Lesson;
