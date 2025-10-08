import React, {useState, useEffect, useRef, Suspense} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber'
import { Points, PointMaterial  } from '@react-three/drei';
import {useControls,button } from 'leva';
import {getFlightTime, getPosAtTime, getFlightRange} from './common/UtilityFunctions'
import {MathJaxContext, MathJax} from 'better-react-mathjax'
import {setPointsFarAway, setRefVisibility} from '../../common/Utilities';
import BoxFloor from '../../common/BoxFloor';
import Ball from '../../common/Ball';
import Arrow2D from '../../common/Arrow2D';
import TrackParabolicLines from '../../common/TrackParabolicLines';
import Caption from '../../common/Caption';
import Angle from '../../common/Angle';

/*=== set for positioning ===*/
const floorLevel = -3;
const floorThickness = 0.5;
let ballScale = 0.2;

/*=== constants ===*/
let startPosition = new THREE.Vector3(-2, floorLevel + floorThickness/2 + ballScale, 0);
let startPosition2 = new THREE.Vector3(-8, floorLevel + floorThickness/2 + ballScale, 0);
const _gravity = 10;
const displacementFactor = 3.5;

/*=== variables ===*/
let v_u = 20;
let v_theta = 60;

let v_theta2 = 50;
let v_u2 = v_u*Math.sin(v_theta*Math.PI/180)/Math.sin(v_theta2*Math.PI/180);

let v_time = 0;
let v_opacity = 1;
let v_v0VectorVisible = false;
let v_v02VectorVisible = false;
let v_v0yVectorVisible = false;
let v_v0y2VectorVisible = false;
let v_captionVisible = false;

const numStars = 1000;
const positions = new Float32Array(numStars * 3);
setPointsFarAway(numStars,positions);

const positions2 = new Float32Array(numStars * 3);
setPointsFarAway(numStars,positions2);

let fromTheta = 0;
let toTheta = 60;
let v0Scale = 3;
let v02Scale = v0Scale * v_u2/v_u;
let v0yScale = 3*Math.sin(v_theta*Math.PI/180);
let v0y2Scale = v02Scale*Math.sin(v_theta2*Math.PI/180);

let caption = [<></>];
let captionWidth = 400;
let captionPosition = [0,3,0];

const mathJaxConfig = {
  tex2jax: {
    inlineMath: [['$', '$'], ['\\(', '\\)']],
    displayMath: [['$$', '$$'], ['\\[', '\\]']],
  },
  displayAlign: 'left', // Set to left align
};

function Lesson (props) {

  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [v02VectorVisible, setV02VectorVisible] = useState(false);  
  const [v0yVectorVisible, setV0yVectorVisible] = useState(false);  
  const [v0y2VectorVisible, setV0y2VectorVisible] = useState(false);  
  const [captionVisible, setCaptionVisible] = useState(false);  
  const [angleVisible, setAngleVisible] = useState(true);
  const [angle2Visible, setAngle2Visible] = useState(true);
  const [toAngle, setToAngle] = useState(60);
  const [toAngle2, setToAngle2] = useState(60);

  const ballRef = useRef();
  const ball2Ref = useRef();
  const v0VecRef = useRef();
  const v02VecRef = useRef();
  const v0yVecRef = useRef();
  const v0y2VecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const trackParabolicLineMaxRef = useRef();
  const angleRef = useRef();
  const angle2Ref = useRef();
  const pointsRef = useRef();
  const points2Ref = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: 0, max: 6.50, step: 0.01, onChange: (value) => onTimeChange(value)},
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "v0 vec": {value: v_v0VectorVisible, onChange: (value) => onV0VectorVisibleChange(value), render: () => props.mode === 1},
    "v02 vec": {value: v_v02VectorVisible, onChange: (value) => onV02VectorVisibleChange(value), render: () => props.mode === 1},
    "v0y vec": {value: v_v0yVectorVisible, onChange: (value) => onV0yVectorVisibleChange(value), render: () => props.mode === 1},
    "v0y2 vec": {value: v_v0y2VectorVisible, onChange: (value) => onV0y2VectorVisibleChange(value), render: () => props.mode === 1},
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
  const {} = useControls('animations',
    { "launch": button(() => {launchProjectile()})
  });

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

      const currentPos = new THREE.Vector3(ballRef.current.position.x,ballRef.current.position.y,ballRef.current.position.z);
      if (currentPos.distanceTo(ballRef.prevPosition) > 0.3) {
        pointsRef.current.geometry.attributes.position.array[ballRef.positionIndex*3] = ballRef.current.position.x;
        pointsRef.current.geometry.attributes.position.array[ballRef.positionIndex*3+1] = ballRef.current.position.y;
        pointsRef.current.geometry.attributes.position.array[ballRef.positionIndex*3+2] = ballRef.current.position.z;
  
        pointsRef.current.geometry.attributes.position.needsUpdate = true; // Mark for update
  
        ballRef.positionIndex++;
        ballRef.prevPosition.x = ballRef.current.position.x;
        ballRef.prevPosition.y = ballRef.current.position.y;
        ballRef.prevPosition.z = ballRef.current.position.z;
  
      }

      /*=== set positions of vel vector, angles ===*/
      setPositionsOfRelated(v_u, v_theta, _gravity, ballRef.currentTime);

    }

    const ball2Animate = (ball2Ref.currentTime<=ball2Ref.totalTimeTaken) ? true : false;
    if (!ball2Animate) {ball2Ref.animate = false}
    if (ball2Animate) {ball2Ref.currentTime += delta} 
    if (ball2Ref.current && ball2Animate && ball2Ref.animate) {
      ball2Ref.current.position.y = ball2Ref.startPosition.y + (ball2Ref.u*Math.sin(ball2Ref.theta*Math.PI/180)*ball2Ref.currentTime - 0.5*_gravity*ball2Ref.currentTime*ball2Ref.currentTime)/displacementFactor;      
      ball2Ref.current.position.x = ball2Ref.startPosition.x + (ball2Ref.u*Math.cos(ball2Ref.theta*Math.PI/180)*ball2Ref.currentTime)/displacementFactor;      

      const currentPos = new THREE.Vector3(ball2Ref.current.position.x,ball2Ref.current.position.y,ball2Ref.current.position.z);
      if (currentPos.distanceTo(ball2Ref.prevPosition) > 0.3) {
        points2Ref.current.geometry.attributes.position.array[ball2Ref.positionIndex*3] = ball2Ref.current.position.x;
        points2Ref.current.geometry.attributes.position.array[ball2Ref.positionIndex*3+1] = ball2Ref.current.position.y;
        points2Ref.current.geometry.attributes.position.array[ball2Ref.positionIndex*3+2] = ball2Ref.current.position.z;
  
        points2Ref.current.geometry.attributes.position.needsUpdate = true; // Mark for update
  
        ball2Ref.positionIndex++;
        ball2Ref.prevPosition.x = ball2Ref.current.position.x;
        ball2Ref.prevPosition.y = ball2Ref.current.position.y;
        ball2Ref.prevPosition.z = ball2Ref.current.position.z;
  
      }

      /*=== set positions of vel vector, angles ===*/
      setPositionsOfRelated(v_u, v_theta, _gravity, ball2Ref.currentTime);

    }

  },[]);

  /*==================================================================*/
  const scene1 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    ball2Ref.current.position.x = startPosition2.x;
    ball2Ref.current.position.y = startPosition2.y;
    
    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(startPosition.x, startPosition.y, startPosition.z);
    ballRef.prevPosition = new THREE.Vector3(startPosition.x, startPosition.y, startPosition.z);
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);

    ball2Ref.u = v_u2;
    ball2Ref.theta = v_theta2;
    ball2Ref.animate = false;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ball2Ref.prevPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ball2Ref.totalTimeTaken = getFlightTime(v_u2, v_theta2, _gravity);

    /*=== caption ===*/
    caption = [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext config={mathJaxConfig}><MathJax inline dynamic>{`
      \
        \\begin{aligned}
        H &= \\frac{{v_{0}}^2{sin^2(\\theta)}}{2g} \\\\
        \\frac{{v_{0}}^2{sin^2(60)}}{2g} &= \\frac{{v_{02}}^2{sin^2(50)}}{2g} \\\\
        v_{0}sin(60) &= v_{02}sin(50) \\\\
        \\end{aligned}
      \
    `}</MathJax></MathJaxContext>
    </div>,
    ]
    captionWidth = 400;
    captionPosition = [4,2,0];

    /*=== visible ===*/
    setRefVisibility([ballRef, ball2Ref, v0VecRef, v02VecRef,pointsRef, points2Ref, angleRef, angle2Ref],true);
    setRefVisibility([trackParabolicLineRef,trackParabolicLineMaxRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setV02VectorVisible(true);
    setV0yVectorVisible(false);
    setV0y2VectorVisible(false);
    setCaptionVisible(false);
    setAngleVisible(true);
    setAngle2Visible(true);
    setToAngle(v_theta);
    setToAngle2(v_theta2);

  }

  /*==================================================================*/
  const scene2 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    ball2Ref.current.position.x = startPosition2.x;
    ball2Ref.current.position.y = startPosition2.y;
    
    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(startPosition.x, startPosition.y, startPosition.z);
    ballRef.prevPosition = new THREE.Vector3(startPosition.x, startPosition.y, startPosition.z);
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);

    ball2Ref.u = v_u2;
    ball2Ref.theta = v_theta2;
    ball2Ref.animate = false;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ball2Ref.prevPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ball2Ref.totalTimeTaken = getFlightTime(v_u2, v_theta2, _gravity);

    /*=== caption ===*/
    caption = [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{`\
        \\begin{aligned}
          t &= \\frac{2v_{0}\sin(\\theta)}{g} \\\\
          v_{0}\\sin(60) &= v_{02}\\sin(50) \\\\        
        \\end{aligned}
      \
    `}</MathJax></MathJaxContext>
    </div>,
    ]
    captionWidth = 370;
    captionPosition = [4,2,0];

    /*=== visible ===*/
    setRefVisibility([ballRef, ball2Ref, v0VecRef, v02VecRef,pointsRef, points2Ref, angleRef, angle2Ref],true);
    setRefVisibility([trackParabolicLineRef,trackParabolicLineMaxRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setV02VectorVisible(true);
    setV0yVectorVisible(false);
    setV0y2VectorVisible(false);
    setCaptionVisible(false);
    setAngleVisible(true);
    setAngle2Visible(true);
    setToAngle(v_theta);
    setToAngle2(v_theta2);

  }

  /*==================================================================*/
  const scenePractice = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    ball2Ref.current.position.x = startPosition2.x;
    ball2Ref.current.position.y = startPosition2.y;
    
    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(startPosition.x, startPosition.y, startPosition.z);
    ballRef.prevPosition = new THREE.Vector3(startPosition.x, startPosition.y, startPosition.z);
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);

    ball2Ref.u = v_u2;
    ball2Ref.theta = v_theta2;
    ball2Ref.animate = false;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ball2Ref.prevPosition = new THREE.Vector3(startPosition2.x, startPosition2.y, startPosition2.z);
    ball2Ref.totalTimeTaken = getFlightTime(v_u2, v_theta2, _gravity);

    /*=== caption ===*/
    caption = [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{`\
        \\begin{aligned}
          t &= \\frac{2v_{0}\sin(\\theta)}{g} \\\\
          v_{0}\\sin(60) &= v_{02}\\sin(50) \\\\        
        \\end{aligned}
      \
    `}</MathJax></MathJaxContext>
    </div>,
    ]
    captionWidth = 370;
    captionPosition = [4,2,0];

    /*=== visible ===*/
    setRefVisibility([ballRef, ball2Ref, v0VecRef, v02VecRef,pointsRef, points2Ref, angleRef, angle2Ref, trackParabolicLineRef,trackParabolicLineMaxRef],true);
    setRefVisibility([],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setV02VectorVisible(true);
    setV0yVectorVisible(false);
    setV0y2VectorVisible(false);
    setCaptionVisible(false);
    setAngleVisible(true);
    setAngle2Visible(true);
    setToAngle(v_theta);
    setToAngle2(v_theta2);

  }

  /*==================================================================*/
  const launchProjectile = () => {        
    resetPositions();
    ballRef.currentTime = 0;
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);
    ballRef.animate = true;
    ballRef.positionIndex = 0;

    ball2Ref.currentTime = 0;
    ball2Ref.totalTimeTaken = getFlightTime(v_u2, v_theta2, _gravity);
    ball2Ref.animate = true;
    ball2Ref.positionIndex = 0;

  }
  
  /*==================================================================*/
  const onTimeChange = (value) => {
    v_time = value;
    ballRef.time = v_time;

    const pos = getPosAtTime (v_u, v_theta, _gravity, v_time);
    const range = getFlightRange(v_u, v_theta, _gravity);

    if (pos.x <= range) {
      ballRef.current.position.x = startPosition.x + pos.x/displacementFactor;
      ballRef.current.position.y = startPosition.y + pos.y/displacementFactor;
    }

    setPositionsOfRelated(v_u, v_theta, _gravity, v_time);  

    ball2Ref.time = v_time;

    const pos2 = getPosAtTime (v_u2, v_theta2, _gravity, v_time);
    const range2 = getFlightRange(v_u2, v_theta2, _gravity);

    if (pos2.x <= range2) {
      ball2Ref.current.position.x = startPosition2.x + pos2.x/displacementFactor;
      ball2Ref.current.position.y = startPosition2.y + pos2.y/displacementFactor;  
    }

    setPositionsOfRelated(v_u2, v_theta2, _gravity, v_time);  

  }

  /*==================================================================*/
  const resetPositions = () => {
    for (let i=0; i<numStars; i++) {
      positions[i*3 + 0] = startPosition.x;
      positions[i*3 + 1] = startPosition.y;
      positions[i*3 + 2] = startPosition.z;
    }
    for (let i=0; i<numStars; i++) {
      positions2[i*3 + 0] = startPosition2.x;
      positions2[i*3 + 1] = startPosition2.y;
      positions2[i*3 + 2] = startPosition2.z-0.01;
    }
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
  const onV02VectorVisibleChange = (value) => {
    v_v02VectorVisible = value;
    v02VecRef.current.visible = value;
    setV02VectorVisible(value);
  }

  /*==================================================================*/
  const onV0yVectorVisibleChange = (value) => {
    v_v0yVectorVisible = value;
    v0yVecRef.current.visible = value;
    setV0yVectorVisible(value);
  }

  /*==================================================================*/
  const onV0y2VectorVisibleChange = (value) => {
    v_v0y2VectorVisible = value;
    v0y2VecRef.current.visible = value;
    setV0y2VectorVisible(value);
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

      {/*=== Second ball ===*/}
      <Ball ref={ball2Ref} position={[0,-3,0]} scale={ballScale} color={'#ffa64d'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={v_theta} ref={trackParabolicLineMaxRef} displacementFactor={displacementFactor} size={0.12} color={'#1affa3'}></TrackParabolicLines>
      <TrackParabolicLines visible={true} startPosition={startPosition2} u={v_u2} theta={v_theta2} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.15} color={'#ff00ff'}></TrackParabolicLines>

      {/*=== Track for Main Ball ===*/}
      <Points ref={pointsRef} positions={positions}>
        <PointMaterial
          color="#00ace6"
          size={0.2}
          transparent
        />
      </Points>

      {/*=== Track for Main Ball ===*/}
      <Points ref={points2Ref} positions={positions2}>
        <PointMaterial
          color="#00ace6"
          size={0.2}
          transparent
        />
      </Points>

      {/*=== V0 vector ===*/}
      <Arrow2D ref={v0VecRef} visible={v0VectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale} theta={v_theta} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>
      <Arrow2D ref={v02VecRef} visible={v02VectorVisible} opacity={0.9} origin={[startPosition2.x,startPosition2.y,startPosition2.z]} scale={v02Scale} theta={v_theta2} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>02</sub></div>}> </Arrow2D>

      {/*=== V0Y vector ===*/}
      <Arrow2D ref={v0yVecRef} visible={v0yVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0yScale} theta={90} color={'green'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0y</sub></div>}> </Arrow2D>
      <Arrow2D ref={v0y2VecRef} visible={v0y2VectorVisible} opacity={0.9} origin={[startPosition2.x,startPosition2.y,startPosition2.z]} scale={v0y2Scale} theta={90} color={'green'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0y2</sub></div>}> </Arrow2D>

      {/*=== Height Dimension ===*/}
      <Caption
        ref={captionRef}
        position={captionPosition}
        minWidth={captionWidth}
        center={false}
        headerDiv={null}
        style={{visibility: (captionVisible) ? 'visible' : 'hidden', backgroundColor: '#ccf2ff'}}
        labelDiv={caption}
      />

      {/*=== Angle ===*/}
      <Angle ref={angleRef} visible={angleVisible} origin={[startPosition.x,startPosition.y,startPosition.z-0.001]} hasLabel={true} fromTheta={fromTheta} toTheta={v_theta} labelDiv={<div>{v_theta}</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>
      <Angle ref={angle2Ref} visible={angle2Visible} origin={[startPosition2.x,startPosition2.y,startPosition2.z-0.001]} hasLabel={true} fromTheta={fromTheta} toTheta={v_theta2} labelDiv={<div>{v_theta2}</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>

    </>

  );
};

export default Lesson;
