import React, {useState, useEffect, useRef, Suspense} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber'
import {useControls,button } from 'leva';
import {getPosAtTime} from './common/UtilityFunctions'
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
let v_time = 0;
let v_v0VectorVisible = false;
let v_xDispVectorVisible = false;
let v_yDispVectorVisible = false;
let v_captionVisible = false;
let v_vxVectorVisible = false;
let v_vyVectorVisible = false;
let v_resultantVectorVisible = false;

let fromTheta = 0;
let toTheta = 30;
let v0Scale = 2;

let labelDiv = <></>

let vecScaleFactor = 1;

let vectorX = new THREE.Vector3(1,0,-0.01);
let vectorY = new THREE.Vector3(0,1,-0.01);

const flightTime = 2*v_u/(Math.sqrt(3)*_gravity);
const rangeWall = v_u*Math.cos(v_theta*3.142/180) * flightTime;
const wallHeight = v_u*v_u/(3*_gravity);

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            \\theta &= 60^\\circ \\\\
            \\alpha &= 30^\\circ
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 200, captionPosition: [4,2,0]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            v_{0}cos60 &= vcos30   \\\\
            v_{0}\\frac{1}{2} &= v\\frac{\\sqrt{3}}{2}   \\\\
            v &= \\frac{v_{0}}{\\sqrt{3}} 
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 400, captionPosition: [2,1.2,0]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            v^2sin^2(30) &= v_{0}^2sin^2(60) - 2gh   \\\\
            {\\frac{v_{0}}{\\sqrt{3}}}^2sin^2(30) &= v_{0}^2sin^2(60) - 2gh   \\\\
            v_{0} &= \\sqrt{3gh}  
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
            -vsin(30) &= v_{0}sin(60) - gt   \\\\
            \\frac{v_{0}}{\\sqrt{3}}\\frac{1}{2} &= v_{0}\\frac{\\sqrt{3}}{2} - gt   \\\\
            t &= \\frac{2v_{0}}{g\\sqrt{3}}   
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
            x &= v_{0}cos\\theta * t   \\\\
            x &= v_{0}cos\\theta * \\frac{2v_{0}}{g\\sqrt{3}}  \\\\
            y &= xtan\\theta - \\frac{gx^2}{2v_{0}^2cos^2\\theta} 
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>,
    ], captionWidth: 500, captionPosition: [2,1.2,0]
  }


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
  const [vxVectorVisible, setVxVectorVisible] = useState(false);  
  const [vyVectorVisible, setVyVectorVisible] = useState(false);  
  const [resultantVectorVisible, setResultantVectorVisible] = useState(false);  
  const [angle2Visible, setAngle2Visible] = useState(true);
  const [toAngle2, setToAngle2] = useState(60);

  const ballRef = useRef();
  const xDispVecRef = useRef();
  const yDispVecRef = useRef();
  const v0VecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const angleRef = useRef();
  const angle2Ref = useRef();
  const wallRef = useRef();
  const vxVecRef = useRef();
  const vyVecRef = useRef();
  const resultantVecRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: 0, max: flightTime, step: 0.01, onChange: (value) => onTimeChange(value)},
    "caption index": {
      value: 1, options: [1,2,3,4,5], onChange: (value) => onCaptionsIdxChange(value), render: () => props.mode === 1},    
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "v0 vec": {value: v_v0VectorVisible, onChange: (value) => onV0VectorVisibleChange(value), render: () => props.mode === 1},
    "x": {value: v_xDispVectorVisible, onChange: (value) => onXDispVectorVisibleChange(value), render: () => props.mode === 1},
    "y": {value: v_yDispVectorVisible, onChange: (value) => onYDispVectorVisibleChange(value), render: () => props.mode === 1},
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

    wallRef.current.position.x = startPosition.x + rangeWall/displacementFactor;
    wallRef.current.position.y = startPosition.y + (wallHeight/displacementFactor)/2;

    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;
    resultantVecRef.current.position.x = ballRef.current.position.x;
    resultantVecRef.current.position.y = ballRef.current.position.y;

    yDispVecRef.current.position.x = wallRef.current.position.x + 0.5;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.totalTimeTaken = flightTime;

    labelDiv = <div>x</div>;

    /*=== visible ===*/
    setRefVisibility([ballRef, v0VecRef, trackParabolicLineRef, wallRef],true);
    setRefVisibility([xDispVecRef, yDispVecRef, vxVecRef, vyVecRef, resultantVecRef, angle2Ref],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setXDispVectorVisible(false);
    setYDispVectorVisible(false);
    setAngleVisible(true);
    setVxVectorVisible(false);
    setVyVectorVisible(false);
    setResultantVectorVisible(false);
    setAngle2Visible(false);

    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

  }

  /*==================================================================*/
  const scene2 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    v0VecRef.current.rotation.z = 60*Math.PI/180;

    wallRef.current.position.x = startPosition.x + rangeWall/displacementFactor;
    wallRef.current.position.y = startPosition.y + (wallHeight/displacementFactor)/2;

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
    ballRef.totalTimeTaken = flightTime;

    labelDiv = <div>x</div>;

    yDispVecRef.current.position.x = wallRef.current.position.x + 0.5;

    /*=== visible ===*/
    setRefVisibility([ballRef, v0VecRef, trackParabolicLineRef, vxVecRef, vyVecRef, resultantVecRef, angle2Ref, wallRef],true);
    setRefVisibility([xDispVecRef, yDispVecRef ],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setXDispVectorVisible(false);
    setYDispVectorVisible(false);
    setAngleVisible(true);
    setVxVectorVisible(true);
    setVyVectorVisible(true);
    setResultantVectorVisible(true);
    setAngle2Visible(true);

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

    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;
    resultantVecRef.current.position.x = ballRef.current.position.x;
    resultantVecRef.current.position.y = ballRef.current.position.y;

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
    
    const resAngle = Math.atan(vyMag/vxMag) * 180/Math.PI;
    if (angle2Ref.current) {
      angle2Ref.current.position.x = ballRef.current.position.x;
      angle2Ref.current.position.y = ballRef.current.position.y;  
    }
    //toAngle2 = resAngle;
    setToAngle2(resAngle);

  }

  /*==================================================================*/
  const onV0VectorVisibleChange = (value) => {
    v_v0VectorVisible = value;
    v0VecRef.current.visible = value;
    setV0VectorVisible(value);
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
      <Box ref={wallRef} size={[0.25,wallHeight/displacementFactor,0.25]} color={"#cc9900"} ></Box>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} position={[0,-3,0]} scale={ballScale} color={'#85e085'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={v_theta} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.1}></TrackParabolicLines>

      {/*=== V0 vector ===*/}
      <Arrow2D ref={v0VecRef} visible={v0VectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale} theta={60} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>

      {/*=== X Displacement vector ===*/}
      <Arrow2D ref={xDispVecRef} visible={xDispVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={xScale} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,-90]} labelDiv={labelDiv}> </Arrow2D>

      {/*=== Y Displacement vector ===*/}
      <Arrow2D ref={yDispVecRef} visible={yDispVectorVisible} opacity={0.9} origin={[startPosition.x-0.5,startPosition.y,startPosition.z]} scale={yScale} theta={90} color={'#ff6600'} hasLabel={true} labelRTheta={[0.3,-90]} labelDiv={<div>h</div>}> </Arrow2D>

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

      {/*=== Angle ===*/}
      <Angle ref={angleRef} visible={angleVisible} origin={[startPosition.x,startPosition.y,startPosition.z-0.001]} hasLabel={true} fromTheta={fromTheta} toTheta={toAngle} labelDiv={<div style={{fontSize:18}}>&theta;</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>

      {/*=== Variable Angle ===*/}
      <Angle ref={angle2Ref} visible={angle2Visible} origin={[startPosition.x,startPosition.y,startPosition.z-0.001]} hasLabel={true} fromTheta={fromTheta} toTheta={toAngle2} labelDiv={<div><img src="/images/symbols/alpha.png" width="20" height="20" ></img></div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>

    </>

  );
};

export default Lesson;
