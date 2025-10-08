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
const alpha2 = 45 -inclineAngle/2;

/*=== variables ===*/
let v_u = 15;
let v_theta = (180 - alpha2) + inclineAngle;
let v_theta2 = alpha2 + inclineAngle;
let v_time = 0;
let v_captionVisible = false;
let v_inclineVisible = true;
let v_gravityVisible = false;
let v_gravityXVisible = false;
let v_gravityYVisible = false;
let v_vxVectorVisible = false;
let v_vx2VectorVisible = false;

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
            t &= \\frac{2v_{0}sin(\\textcolor{red}{180-\\alpha})}{gcos\\beta} \\\\
            &= \\frac{2v_{0}sin\\alpha}{gcos\\beta}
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
            R &= \\frac{2v_{0}^2sin(\\textcolor{red}{180-\\alpha}) cos(\\textcolor{red}{180-\\alpha}+\\beta)}{g cos^2\\beta} \\\\
            &= \\frac{2v_{0}^2sin\\alpha cos(\\textcolor{red}{180-\\alpha}+\\beta)}{g cos^2\\beta}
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
            H &= \\frac{{(v_{0}sin(\\textcolor{red}{180-\\alpha}))}^2}{2gcos\\beta} \\\\
            &= \\frac{{(v_{0}sin\\alpha)}^2}{2gcos\\beta}
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 300, captionPosition: [4,-2,0.03]
  },

]


function Lesson (props) {

  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [v02VectorVisible, setV02VectorVisible] = useState(false);  
  const [captionVisible, setCaptionVisible] = useState(false);  
  const [angleVisible, setAngleVisible] = useState(true);
  const [angle2Visible, setAngle2Visible] = useState(true);
  const [inclineVisible, setInclineVisible] = useState(true);
  const [captionIdx, setCaptionIdx] = useState(1);  
  const [gravityVisible, setGravityVisible] = useState(true);
  const [gravityXVisible, setGravityXVisible] = useState(true);
  const [gravityYVisible, setGravityYVisible] = useState(true);
  const [vxVectorVisible, setVxVectorVisible] = useState(false);  
  const [vx2VectorVisible, setVx2VectorVisible] = useState(false);  

  const ball2Ref = useRef();
  const ballRef = useRef();
  const v0VecRef = useRef();
  const v02VecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const trackParabolicLine2Ref = useRef();
  const angleRef = useRef();
  const angle2Ref = useRef();
  const inclineRef = useRef();
  const inclineAngleRef = useRef();
  const gravityRef = useRef();
  const gravityXRef = useRef();
  const gravityYRef = useRef();
  const vxVecRef = useRef();
  const vx2VecRef = useRef();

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
    "incline": {value: v_inclineVisible, onChange: (value) => onInclineVisibleChange(value), render: () => props.mode === 1},
    "caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1},
    "gravity": {value: v_gravityVisible, onChange: (value) => onGravityVisibleChange(value), render: () => props.mode === 1},
    "grav X": {value: v_gravityXVisible, onChange: (value) => onGravityXVisibleChange(value), render: () => props.mode === 1},
    "grav Y": {value: v_gravityYVisible, onChange: (value) => onGravityYVisibleChange(value), render: () => props.mode === 1},
    "vx vec": {value: v_vxVectorVisible, onChange: (value) => onVxVectorVisibleChange(value), render: () => props.mode === 1},
    "vx2 vec": {value: v_vx2VectorVisible, onChange: (value) => onVx2VectorVisibleChange(value), render: () => props.mode === 1},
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

      let pos = getPosAtTime (ballRef.u, ballRef.theta, _gravity, ballRef.currentTime);
      ballRef.current.position.x = startPosition.x + pos.x/displacementFactor;
      ballRef.current.position.y = startPosition.y + pos.y/displacementFactor;
  
    }
    
    const ball2Animate = (ball2Ref.currentTime<=ball2Ref.totalTimeTaken) ? true : false;
    if (!ball2Animate) {ball2Ref.animate = false}
    if (ball2Animate) {ball2Ref.currentTime += delta} 
    if (ball2Ref.current && ball2Animate && ball2Ref.animate) {

      let pos2 = getPosAtTime (ball2Ref.u, ball2Ref.theta, _gravity, ball2Ref.currentTime);
      ball2Ref.current.position.x = startPosition2.x + pos2.x/displacementFactor;
      ball2Ref.current.position.y = startPosition2.y + pos2.y/displacementFactor;
  
    }

  },[]);  


  /*==================================================================*/
  const scene1 = () => {

    /*=== position ===*/

    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    ball2Ref.current.position.x = startPosition2.x;
    ball2Ref.current.position.y = startPosition2.y;

    v0VecRef.current.rotation.z = ((180-alpha2) + inclineAngle)*Math.PI/180;
    v02VecRef.current.rotation.z = (alpha2 + inclineAngle)*Math.PI/180;
    
    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;
    vx2VecRef.current.position.x = ball2Ref.current.position.x;
    vx2VecRef.current.position.y = ball2Ref.current.position.y;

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
    setRefVisibility([ballRef, ball2Ref, v0VecRef, v02VecRef, trackParabolicLineRef, trackParabolicLine2Ref, inclineAngleRef, angleRef, angle2Ref],true);
    setRefVisibility([gravityRef, gravityXRef, gravityYRef, vxVecRef, vx2VecRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setV02VectorVisible(true);
    setCaptionVisible(false);
    setAngleVisible(true);
    setAngle2Visible(true);
    setInclineVisible(true);
    setGravityVisible(false);
    setGravityXVisible(false);
    setGravityYVisible(false);
    setVxVectorVisible(false);
    setVx2VectorVisible(false);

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
    v02VecRef.current.rotation.z = (alpha2 + inclineAngle)*Math.PI/180;
    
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
    setRefVisibility([ballRef, ball2Ref, v0VecRef, v02VecRef, trackParabolicLineRef, trackParabolicLine2Ref, inclineAngleRef, angleRef, angle2Ref],true);
    setRefVisibility([gravityRef, gravityXRef, gravityYRef, vxVecRef, vx2VecRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setV02VectorVisible(true);
    setCaptionVisible(false);
    setAngleVisible(true);
    setAngle2Visible(true);
    setInclineVisible(true);
    setGravityVisible(false);
    setGravityXVisible(false);
    setGravityYVisible(false);
    setVxVectorVisible(false);
    setVx2VectorVisible(false);

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

  }

  /*==================================================================*/
  const launchProjectile = () => {        

    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    ball2Ref.current.position.x = startPosition2.x;
    ball2Ref.current.position.y = startPosition2.y;

    ballRef.u = v_u;
    ballRef.theta = alpha2 + inclineAngle;
    ballRef.animate = true;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(startPosition.x, startPosition.y, startPosition.z);
    ballRef.totalTimeTaken = 2*ballRef.u*Math.sin(alpha2*Math.PI/180) / (_gravity*Math.cos(inclineAngle*Math.PI/180));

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

    let pos = getPosAtTime (v_u, v_theta2, _gravity, v_time);
    ballRef.current.position.x = startPosition.x + pos.x/displacementFactor;
    ballRef.current.position.y = startPosition.y + pos.y/displacementFactor;

    pos = getPosAtTime (v_u, v_theta, _gravity, v_time);
    ball2Ref.current.position.x = startPosition2.x + pos.x/displacementFactor;
    ball2Ref.current.position.y = startPosition2.y + pos.y/displacementFactor;

    setPositionsOfRelated(v_u, v_theta, _gravity, v_time);  
  }


  /*==================================================================*/
  const onCaptionsIdxChange = (value) => {
    setCaptionIdx(value);
  }

  /*==================================================================*/
  const setPositionsOfRelated = (u, theta, gravity, time) => {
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
  const onVx2VectorVisibleChange = (value) => {
    v_vx2VectorVisible = value;
    vx2VecRef.current.visible = value;
    setVx2VectorVisible(value);
  }

  /*==================================================================*/
  const onVxVectorVisibleChange = (value) => {
    v_vxVectorVisible = value;
    vxVecRef.current.visible = value;
    setVxVectorVisible(value);
  }


  return (
    <>
      <BoxFloor ></BoxFloor>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} position={startPosition} scale={ballScale} color={'#ff3333'} ></Ball>
      <Ball ref={ball2Ref} position={startPosition2} scale={ballScale} color={'#85e085'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition2} u={v_u} theta={v_theta} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.15} yDisplacement={-(startPosition2.y-(floorLevel + floorThickness/2))*displacementFactor}></TrackParabolicLines>
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={v_theta2} ref={trackParabolicLine2Ref} displacementFactor={displacementFactor} size={0.15} color={"red"}></TrackParabolicLines>

      {/*=== V0 vector ===*/}
      <Arrow2D ref={v0VecRef} visible={true} opacity={0.9} origin={[startPosition2.x,startPosition2.y,startPosition2.z]} scale={v0Scale} theta={60} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>
      <Arrow2D ref={v02VecRef} visible={true} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale} theta={60} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>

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
      <Angle ref={angleRef} visible={angleVisible} origin={[startPosition.x,startPosition.y,startPosition.z-0.001]} hasLabel={true} fromTheta={inclineAngle} toTheta={v_theta2} labelDiv={<div style={{fontSize:18}}>&alpha;</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>
      <Angle ref={angle2Ref} visible={angle2Visible} origin={[startPosition2.x,startPosition2.y,startPosition2.z-0.001]} hasLabel={true} fromTheta={v_theta} toTheta={inclineAngle+180} labelDiv={<div style={{fontSize:18}}>&alpha;</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}} color={'#ffaa00'}> </Angle>

      {/*=== Incline Angle ===*/}
      <Angle ref={inclineAngleRef} visible={true} origin={[startPosition.x,startPosition.y-ballScale,startPosition.z+0.25+0.001]} hasLabel={true} fromTheta={fromTheta} toTheta={inclineAngle} labelDiv={<div>&beta;</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>

      <Incline ref={inclineRef} visible={inclineVisible} position={[startPosition.x,startPosition.y-ballScale,startPosition.z-0.25]} scale={12}></Incline>

      {/*=== Gravity vector ===*/}
      <Arrow2D ref={gravityRef} visible={gravityVisible} opacity={0.5} origin={[-2,4,0]} scale={1.5} theta={270} color={'#ff6600'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>g</div>}> </Arrow2D>
      <Arrow2D ref={gravityXRef} visible={gravityXVisible} opacity={0.9} origin={[-2,4,0]} scale={1.5*Math.sin(inclineAngle*Math.PI/180)} theta={270+inclineAngle-90} color={'#ff80ff'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>gsin(&beta;)</div>}> </Arrow2D>
      <Arrow2D ref={gravityYRef} visible={gravityYVisible} opacity={0.9} origin={[-2,4,0]} scale={1.5*Math.cos(inclineAngle*Math.PI/180)} theta={270+inclineAngle} color={'#ff80ff'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>gcos(&beta;)</div>}> </Arrow2D>

      {/*=== Vx & Vy vectors ===*/}
      <Arrow2D ref={vxVecRef} visible={vxVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale*Math.cos(inclineAngle*Math.PI/180)} theta={0+inclineAngle} color={'#cc66ff'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>v<sub>0x</sub></div>}> </Arrow2D>
      <Arrow2D ref={vx2VecRef} visible={vx2VectorVisible} opacity={0.9} origin={[startPosition2.x,startPosition2.y,startPosition2.z]} scale={v0Scale*Math.cos(inclineAngle*Math.PI/180)} theta={180+inclineAngle} color={'#cc66ff'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>v<sub>0x</sub></div>}> </Arrow2D>

    </>

  );
};

export default Lesson;
