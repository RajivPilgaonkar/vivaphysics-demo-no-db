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
import TrackStraightLines from '../../common/TrackStraightLines';
import Caption from '../../common/Caption';
import ProjectilePositions from '../../common/ProjectilePositions';
import LineDashed from '../../common/LineDashed';

/*=== set for positioning ===*/
const floorLevel = -3.2;
const floorThickness = 0.5;
let ballScale = 0.2;

/*=== constants ===*/
let startPosition = new THREE.Vector3(-7, floorLevel + floorThickness/2 + ballScale, 0);
let _gravity = 10;
const displacementFactor = 3.5;

/*=== variables ===*/
let v_u = 25;
let v_theta = 30;
let v_time = 0;
let v_opacity = 1;
let v_v0VectorVisible = false;
let v_v0xVectorVisible = false;
let v_v0yVectorVisible = false;
let v_captionVisible = false;
let v_diffLineVisible = false;

let v0Scale = 3;
let v0xScale = 3*Math.cos(v_theta*Math.PI/180);
let v0yScale = 3*Math.sin(v_theta*Math.PI/180);

let caption = [<></>];
let captionWidth = 400;
let captionPosition = [0,3,0];

const timeTaken = getFlightTime(v_u, v_theta, _gravity);  

function Lesson (props) {

  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [v0xVectorVisible, setV0xVectorVisible] = useState(true);  
  const [v0yVectorVisible, setV0yVectorVisible] = useState(true);  
  const [captionVisible, setCaptionVisible] = useState(false);  

  const projPosRef = useRef();
  const projPos2Ref = useRef();
  const ballRef = useRef();
  const v0VecRef = useRef();
  const v0xVecRef = useRef();
  const v0yVecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const trackStraightLineRef = useRef();
  const floorRef = useRef();
  const diffLineRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: 0, max: timeTaken, step: 0.01, onChange: (value) => onTimeChange(value)},
    opacity: {value: v_opacity, min: 0, max: 1, step: 0.1, onChange: (value) => onOpacityChange(value), render: () => props.mode === 1},
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "v0 vec": {value: v_v0VectorVisible, onChange: (value) => onV0VectorVisibleChange(value), render: () => props.mode === 1},
    "v0x vec": {value: v_v0xVectorVisible, onChange: (value) => onV0xVectorVisibleChange(value), render: () => props.mode === 1},
    "v0y vec": {value: v_v0yVectorVisible, onChange: (value) => onV0yVectorVisibleChange(value), render: () => props.mode === 1},
    "diff Line": {value: v_diffLineVisible, onChange: (value) => onDiffLineVisibleChange(value), render: () => props.mode === 1},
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
      setPositionsOfRelated(_gravity, ballRef.currentTime);

    }

  },[]);

  /*==================================================================*/
  const scene1 = () => {

    _gravity = 0;

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    floorRef.current.visible = true;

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
        y &= v_{0y}t \\\\
        y &= v_{0}sin(\\theta)t \\\\
      \\end{aligned}
      \
    `}</MathJax></MathJaxContext></div>,
    ]
    captionWidth = 250;
    captionPosition = [-4,3,0];

    setPositionsOfRelated(_gravity, 0);

    /*=== visible ===*/
    setRefVisibility([ballRef, trackStraightLineRef, v0VecRef, projPosRef],true);
    setRefVisibility([trackParabolicLineRef, projPos2Ref, v0xVecRef, v0yVecRef ],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setCaptionVisible(false);

  }

  /*==================================================================*/
  const scene2 = () => {

    _gravity = 10;

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    
    /*=== caption ===*/
    caption = [<div style={{color: 'black', fontSize: 24}}>The parablic path of the projectile is due to <strong style={{color: 'red'}}>gravity</strong></div>]
    captionWidth = 400;
    captionPosition = [4,3,0];

    setPositionsOfRelated(_gravity, 0);

    /*=== visible ===*/
    setRefVisibility([ballRef, trackStraightLineRef, v0VecRef, projPosRef, trackParabolicLineRef, projPos2Ref],true);
    setRefVisibility([v0xVecRef, v0yVecRef ],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setCaptionVisible(false);

  }

  /*==================================================================*/
  const scene3 = () => {

    _gravity = 10;

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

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
        y &= v_{0}sin(\\theta)t + \\textcolor{red} {\\frac{1}{2}*{a_y}t^2} \\\\
        y &= v_{0}sin(\\theta)t - \\textcolor{red} {\\frac{1}{2}*gt^2} \\\\
      \\end{aligned}
      \
    `}</MathJax></MathJaxContext></div>,
    ]
    captionWidth = 400;
    captionPosition = [-4,3,0];

    setPositionsOfRelated(_gravity, 0);

    /*=== visible ===*/
    setRefVisibility([ballRef, trackStraightLineRef, v0VecRef, projPosRef, trackParabolicLineRef, projPos2Ref],true);
    setRefVisibility([v0xVecRef, v0yVecRef ],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setCaptionVisible(false);

  }

  /*==================================================================*/
  const scenePractice = () => {

    _gravity = 10;

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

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
        y &= v_{0}sin(\\theta)t + \\textcolor{red} {\\frac{1}{2}*{a_y}t^2} \\\\
        y &= v_{0}sin(\\theta)t - \\textcolor{red} {\\frac{1}{2}*gt^2} \\\\
      \\end{aligned}
      \
    `}</MathJax></MathJaxContext></div>,
    ]
    captionWidth = 400;
    captionPosition = [-4,3,0];

    setPositionsOfRelated(_gravity, 0);

    /*=== visible ===*/
    setRefVisibility([ballRef, trackStraightLineRef, v0VecRef, projPosRef, trackParabolicLineRef, projPos2Ref],true);
    setRefVisibility([v0xVecRef, v0yVecRef ],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setCaptionVisible(false);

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

    setPositionsOfRelated(_gravity, v_time);  
  }

  /*==================================================================*/
  const setPositionsOfRelated = (gravity, time) => {    

    diffLineRef.current.position.x = ballRef.current.position.x;
    diffLineRef.current.position.y = ballRef.current.position.y;
    diffLineRef.current.scale.x = Math.abs(0.5*gravity*time*time/displacementFactor);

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
  const onCaptionVisibleChange = (value) => {
    v_captionVisible = value;
    if (captionRef.current) {
      captionRef.current.visible = value;
    }
    setCaptionVisible(value);
  }

  /*==================================================================*/
  const onDiffLineVisibleChange = (value) => {
    v_diffLineVisible = value;
    diffLineRef.current.visible = value;
  }

  return (
    <>
      <BoxFloor ref={floorRef} position={[0,floorLevel,0]}></BoxFloor>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} position={[0,-3,0]} scale={ballScale} color={'#85e085'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={v_theta} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.1}></TrackParabolicLines>
      {/*=== Track for ball in straight line ===*/}
      <TrackStraightLines visible={true} segments={[[startPosition.x, startPosition.y, startPosition.z],[startPosition.x+v_u*Math.cos(v_theta*Math.PI/180), startPosition.y+v_u*Math.sin(v_theta*Math.PI/180), 0]]} ref={trackStraightLineRef}></TrackStraightLines>

      {/*=== V0 vector ===*/}
      <Arrow2D ref={v0VecRef} visible={v0VectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale} theta={30} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>
      <Arrow2D ref={v0xVecRef} visible={v0xVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0xScale} theta={0} color={'red'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0x</sub></div>}> </Arrow2D>
      <Arrow2D ref={v0yVecRef} visible={v0yVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0yScale} theta={90} color={'green'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0y</sub></div>}> </Arrow2D>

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

      <ProjectilePositions ref={projPosRef} origin={[startPosition.x,startPosition.y,startPosition.z]} intervals={[0.6,1.2,1.8]} displacementFactor={displacementFactor} theta={v_theta} u={v_u} g={0} opacity={0.5}></ProjectilePositions>
      <ProjectilePositions ref={projPos2Ref} origin={[startPosition.x,startPosition.y,startPosition.z]} intervals={[0.6,1.2,1.8]} displacementFactor={displacementFactor} theta={v_theta} u={v_u} g={10} opacity={0.5}></ProjectilePositions>

      {/*=== Dashed line for reference line connecting balls ===*/}
      <LineDashed ref={diffLineRef} visible={v_diffLineVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={1} angle={90} color={'#66ffcc'} hasLabel={false} lineWidth={0.06}> </LineDashed>

    </>

  );
};

export default Lesson;
