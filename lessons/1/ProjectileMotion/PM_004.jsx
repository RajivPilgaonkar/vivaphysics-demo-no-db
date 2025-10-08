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
import LineDashed from '../../common/LineDashed';
import Caption from '../../common/Caption';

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
let v_opacity = 1;
let v_v0VectorVisible = false;
let v_v0xVectorVisible = false;
let v_v0yVectorVisible = false;
let v_vyVectorVisible = false;
let v_gravVectorVisible = false;
let v_captionVisible = false;
let v_dashedLineVisible = false;

let v0Scale = 3;
let v0xScale = 3*Math.cos(v_theta*Math.PI/180);
let v0yScale = 3*Math.sin(v_theta*Math.PI/180);

let caption = [<></>];
let captionWidth = 400;
let captionPosition = [0,3,0];

let ballSeparation = 12;

function Lesson (props) {

  const [gravVectorVisible, setGravVectorVisible] = useState(false);  
  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [v0xVectorVisible, setV0xVectorVisible] = useState(true);  
  const [v0yVectorVisible, setV0yVectorVisible] = useState(true);  
  const [vyVectorVisible, setVyVectorVisible] = useState(false);  
  const [captionVisible, setCaptionVisible] = useState(false);  
  const [lineDashedVisible, setlineDashedVisible] = useState(true);

  const ballRef = useRef();
  const gravVecRef = useRef();
  const v0VecRef = useRef();
  const v0xVecRef = useRef();
  const v0yVecRef = useRef();
  const vyVecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const lineDashedRef = useRef();
  const ball2Ref = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: 0, max: 3.46, step: 0.01, onChange: (value) => onTimeChange(value)},
    opacity: {value: v_opacity, min: 0, max: 1, step: 0.1, onChange: (value) => onOpacityChange(value), render: () => props.mode === 1},
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "v0 vec": {value: v_v0VectorVisible, onChange: (value) => onV0VectorVisibleChange(value), render: () => props.mode === 1},
    "v0x vec": {value: v_v0xVectorVisible, onChange: (value) => onV0xVectorVisibleChange(value), render: () => props.mode === 1},
    "v0y vec": {value: v_v0yVectorVisible, onChange: (value) => onV0yVectorVisibleChange(value), render: () => props.mode === 1},
    "vy vec": {value: v_vyVectorVisible, onChange: (value) => onVyVectorVisibleChange(value), render: () => props.mode === 1},
    "gravity": {value: v_gravVectorVisible, onChange: (value) => onGravVectorVisibleChange(value), render: () => props.mode === 1},
    "ref Line": {value: v_dashedLineVisible, onChange: (value) => onDashedLineVisibleChange(value), render: () => props.mode === 1},
    "caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1},
  });

  // leva -- scenes
  const sceneConfig = (props.mode === 1) ? 
  { 
    "scene_1": button(() => {scene1()}),
    "scene_2": button(() => {scene2()}),
    "scene_3": button(() => {scene3()}),
    "scene_4": button(() => {scene4()}),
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

    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.rotation.z = 90*Math.PI/180;

    ball2Ref.current.position.x = startPosition.x + ballSeparation;
    ball2Ref.current.position.y = startPosition.y;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    /*=== caption ===*/
    caption = [<></>]

    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, v0VecRef, v0xVecRef, v0yVecRef],true);
    setRefVisibility([gravVecRef, lineDashedRef, vyVecRef, ball2Ref],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setV0xVectorVisible(true);
    setV0yVectorVisible(true);
    setVyVectorVisible(false);
    setCaptionVisible(false);
    setGravVectorVisible(false);

  }

  /*==================================================================*/
  const scene2 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.rotation.z = 90*Math.PI/180;

    ball2Ref.current.position.x = startPosition.x + ballSeparation;
    ball2Ref.current.position.y = startPosition.y;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    
    /*=== caption ===*/
    caption = [<div style={{color: 'black', fontSize: 24}}>The acceleration along the y-axis is <strong style={{color: 'red'}}>-g</strong>. This would mean the velocity along the y-axis <strong style={{color: 'red'}}>will decrease on the way up</strong> and <strong style={{color: 'red'}}>will increase on the way down</strong>.</div>]
    captionWidth = 400;
    captionPosition = [4,3,0];

    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, vyVecRef],true);
    setRefVisibility([gravVecRef, v0VecRef, v0xVecRef, v0yVecRef, lineDashedRef, ball2Ref],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setVyVectorVisible(true);
    setCaptionVisible(false);
    setGravVectorVisible(false);

  }

  /*==================================================================*/
  const scene3 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.rotation.z = 90*Math.PI/180;

    ball2Ref.current.position.x = startPosition.x + ballSeparation;
    ball2Ref.current.position.y = startPosition.y;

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
        v_{y} &= v_{0y} + {a_y}t \\\\
        v_{y} &= v_{0y} - \\textcolor{red}{g}t \\\\
      \\end{aligned}
      \
    `}</MathJax></MathJaxContext></div>,
    ]
    captionWidth = 250;
    captionPosition = [5,3,0];
    
    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, vyVecRef],true);
    setRefVisibility([gravVecRef, v0VecRef, v0xVecRef, v0yVecRef, lineDashedRef, ball2Ref],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setVyVectorVisible(true);
    setCaptionVisible(false);
    setGravVectorVisible(false);

  }

  /*==================================================================*/
  const scene4 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.rotation.z = 90*Math.PI/180;

    ball2Ref.current.position.x = startPosition.x + ballSeparation;
    ball2Ref.current.position.y = startPosition.y;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    /*=== caption ===*/
    caption = [<div style={{color: 'black', fontSize: 24}}>The velocity along the y-axis is exactly that of a ball thrown vertically upwards with an initial velocity of <strong style={{color: 'red'}}>v<sub>0</sub> * sin(&theta;)</strong>.</div>]
    captionWidth = 400;
    captionPosition = [4,3,0];
    
    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, vyVecRef, ball2Ref],true);
    setRefVisibility([gravVecRef, v0VecRef, v0xVecRef, v0yVecRef, lineDashedRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setVyVectorVisible(true);
    setCaptionVisible(false);
    setGravVectorVisible(false);

  }

  /*==================================================================*/
  const scenePractice = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;
    vyVecRef.current.rotation.z = 90*Math.PI/180;

    ball2Ref.current.position.x = startPosition.x + ballSeparation;
    ball2Ref.current.position.y = startPosition.y;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    /*=== caption ===*/
    caption = [<div style={{color: 'black', fontSize: 24}}>The velocity along the x-axis <strong style={{color: 'red'}}>is constant</strong>.</div>]
    captionWidth = 400;
    captionPosition = [4,3,0];
    
    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, vyVecRef, ball2Ref, lineDashedRef],true);
    setRefVisibility([gravVecRef, v0VecRef, v0xVecRef, v0yVecRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setVyVectorVisible(true);
    setCaptionVisible(false);
    setGravVectorVisible(false);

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
  const setPositionsOfRelated = (u, theta, gravity, time) => {

    vyVecRef.current.position.x = ballRef.current.position.x;
    vyVecRef.current.position.y = ballRef.current.position.y;

    const v = u*Math.sin(theta*Math.PI/180) - gravity*time;
    vyVecRef.current.rotation.z = (v >= 0) ? 90*Math.PI/180 : -90*Math.PI/180;
    vyVecRef.current.scale.x = Math.abs(v/u*Math.sin(theta*Math.PI/180));

    ball2Ref.current.position.y = ballRef.current.position.y;      

    lineDashedRef.current.position.x = ballRef.current.position.x;
    lineDashedRef.current.position.y = ballRef.current.position.y;
    lineDashedRef.current.scale.x = Math.abs(ball2Ref.current.position.x - ballRef.current.position.x);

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
  const onVyVectorVisibleChange = (value) => {
    v_vyVectorVisible = value;
    vyVecRef.current.visible = value;
    setVyVectorVisible(value);
  }

  /*==================================================================*/
  const onGravVectorVisibleChange  = (value) => {
    v_gravVectorVisible = value;
    gravVecRef.current.visible = value;
    setGravVectorVisible(value);
  }

  /*==================================================================*/
  const onDashedLineVisibleChange = (value) => {
    v_dashedLineVisible = value;
    lineDashedRef.current.visible = value;
    setlineDashedVisible(value);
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
      <Arrow2D ref={v0xVecRef} visible={v0xVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0xScale} theta={0} color={'red'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0x</sub></div>}> </Arrow2D>
      <Arrow2D ref={v0yVecRef} visible={v0yVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0yScale} theta={90} color={'green'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0y</sub></div>}> </Arrow2D>

      {/*=== Vy vector ===*/}
      <Arrow2D ref={vyVecRef} visible={vyVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0xScale} theta={90} color={'red'} hasLabel={true} labelRTheta={[0.6,90]} labelDiv={<div>v<sub>y</sub></div>}> </Arrow2D>

      {/*=== Gravity vector ===*/}
      <Arrow2D ref={gravVecRef} visible={gravVectorVisible} opacity={0.9} origin={[3,3,0]} scale={1.5} theta={270} color={'#ff6600'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>g</div>}> </Arrow2D>

      {/*=== Dashed line for reference line connecting ball to cart ===*/}
      <LineDashed ref={lineDashedRef} visible={lineDashedVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={1} angle={0} color={'#66ffcc'} hasLabel={false} > </LineDashed>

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

      {/*=== 2nd ball ===*/}
      <Ball ref={ball2Ref} position={[startPosition.x+ballSeparation,startPosition.y,startPosition.z]} scale={ballScale} color={'#ffd11a'} ></Ball>

    </>

  );
};

export default Lesson;
