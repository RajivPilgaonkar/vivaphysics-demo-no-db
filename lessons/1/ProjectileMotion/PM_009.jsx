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
let startPosition = new THREE.Vector3(-7, floorLevel + floorThickness/2 + ballScale, 0);
const _gravity = 10;
const displacementFactor = 3.5;

/*=== variables ===*/
let v_u = 20;
let v_theta = 60;
let v_time = 0;
let v_opacity = 1;
let v_v0VectorVisible = false;
let v_captionVisible = false;

const numStars = 1000;
const positions = new Float32Array(numStars * 3);
setPointsFarAway(numStars,positions);

const positions2 = new Float32Array(numStars * 3);
setPointsFarAway(numStars,positions2);

let fromTheta = 0;
let toTheta = 60;
let v0Scale = 3;

let caption = [<></>];
let captionWidth = 400;
let captionPosition = [0,3,0];

function Lesson (props) {

  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [captionVisible, setCaptionVisible] = useState(false);  
  const [angleVisible, setAngleVisible] = useState(true);
  const [toAngle, setToAngle] = useState(60);

  const ballRef = useRef();
  const ball2Ref = useRef();
  const v0VecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const trackParabolicLineMaxRef = useRef();
  const angleRef = useRef();
  const pointsRef = useRef();
  const points2Ref = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    angle: {value: v_theta, min: 20, max: 70, step: 1, onChange: (value) => onThetaChange(value)},
    time: {value: v_time, min: 0, max: 6.50, step: 0.01, onChange: (value) => onTimeChange(value), render: () => props.mode === 1},
    opacity: {value: v_opacity, min: 0, max: 1, step: 0.1, onChange: (value) => onOpacityChange(value), render: () => props.mode === 1},
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "v0 vec": {value: v_v0VectorVisible, onChange: (value) => onV0VectorVisibleChange(value), render: () => props.mode === 1},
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

    ball2Ref.current.position.x = startPosition.x;
    ball2Ref.current.position.y = startPosition.y;
    
    v0VecRef.current.rotation.z = v_theta*Math.PI/180;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.prevPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);

    ball2Ref.u = v_u;
    ball2Ref.theta = 90-v_theta;
    ball2Ref.animate = false;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(ball2Ref.current.position.x, ball2Ref.current.position.y, ball2Ref.current.position.z);
    ball2Ref.prevPosition = new THREE.Vector3(ball2Ref.current.position.x, ball2Ref.current.position.y, ball2Ref.current.position.z);
    ball2Ref.totalTimeTaken = getFlightTime(v_u, 90-v_theta, _gravity);

    /*=== caption ===*/
    caption = [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{`\
        \\begin{aligned}
          R &= \\frac{{v_{0}^2}sin(2\\theta)}{g} \\\\
        \\end{aligned}
      \
    `}</MathJax></MathJaxContext>
    <div style={{color: 'blue'}}>(20,70) (30,60) (40,50)</div>
    </div>,
    ]
    captionWidth = 400;
    captionPosition = [4,2,0];

    /*=== visible ===*/
    setRefVisibility([ballRef, ball2Ref, v0VecRef, pointsRef, points2Ref],true);
    setRefVisibility([trackParabolicLineRef,trackParabolicLineMaxRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setAngleVisible(true);
    setToAngle(v_theta);

  }

  /*==================================================================*/
  const scene2 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    ball2Ref.current.position.x = startPosition.x;
    ball2Ref.current.position.y = startPosition.y;
    
    v0VecRef.current.rotation.z = v_theta*Math.PI/180;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.prevPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);

    ball2Ref.u = v_u;
    ball2Ref.theta = 90-v_theta;
    ball2Ref.animate = false;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(ball2Ref.current.position.x, ball2Ref.current.position.y, ball2Ref.current.position.z);
    ball2Ref.prevPosition = new THREE.Vector3(ball2Ref.current.position.x, ball2Ref.current.position.y, ball2Ref.current.position.z);
    ball2Ref.totalTimeTaken = getFlightTime(v_u, 90-v_theta, _gravity);

    /*=== caption ===*/
    caption = [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{`\
        \\begin{aligned}
          R &= \\frac{{v_{0}^2}\\textcolor{blue}{sin(2\\theta)}}{g} \\\\
          \\textcolor{blue}{sin(2(90-\\theta))} &= \\textcolor{blue}{sin(180-2\\theta)} \\\\
          \\textcolor{blue}{sin(2(90-\\theta))} &= \\textcolor{blue}{sin(2\\theta)} \\\\
        \\end{aligned}
      \
    `}</MathJax></MathJaxContext></div>,
    ]
    captionWidth = 400;
    captionPosition = [4,2,0];

    /*=== visible ===*/
    setRefVisibility([ballRef, ball2Ref, v0VecRef, trackParabolicLineRef,trackParabolicLineMaxRef],true);
    setRefVisibility([pointsRef, points2Ref],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setAngleVisible(true);
    setToAngle(v_theta);

  }

  /*==================================================================*/
  const scenePractice = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    ball2Ref.current.position.x = startPosition.x;
    ball2Ref.current.position.y = startPosition.y;
    
    v0VecRef.current.rotation.z = v_theta*Math.PI/180;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.prevPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);

    ball2Ref.u = v_u;
    ball2Ref.theta = 90-v_theta;
    ball2Ref.animate = false;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(ball2Ref.current.position.x, ball2Ref.current.position.y, ball2Ref.current.position.z);
    ball2Ref.prevPosition = new THREE.Vector3(ball2Ref.current.position.x, ball2Ref.current.position.y, ball2Ref.current.position.z);
    ball2Ref.totalTimeTaken = getFlightTime(v_u, 90-v_theta, _gravity);

    /*=== caption ===*/
    caption = [
]
    captionWidth = 400;
    captionPosition = [4,2,0];

    /*=== visible ===*/
    setRefVisibility([ballRef, ball2Ref, v0VecRef, trackParabolicLineRef,trackParabolicLineMaxRef],true);
    setRefVisibility([pointsRef, points2Ref],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setAngleVisible(true);
    setToAngle(v_theta);

  }

  /*==================================================================*/
  const launchProjectile = () => {        
    resetPositions();
    ballRef.currentTime = 0;
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);
    ballRef.animate = true;
    ballRef.positionIndex = 0;

    ball2Ref.currentTime = 0;
    ball2Ref.totalTimeTaken = getFlightTime(v_u, 90-v_theta, _gravity);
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

    const theta2 = 90-v_theta;
    const pos2 = getPosAtTime (v_u, theta2, _gravity, v_time);
    const range2 = getFlightRange(v_u, theta2, _gravity);

    if (pos2.x <= range2) {
      ball2Ref.current.position.x = startPosition.x + pos2.x/displacementFactor;
      ball2Ref.current.position.y = startPosition.y + pos2.y/displacementFactor;  
    }

    setPositionsOfRelated(v_u, 90-v_theta, _gravity, v_time);  

  }

  /*==================================================================*/
  const onThetaChange = (value) => {
    v_theta = value;
    ballRef.theta = v_theta;
    ball2Ref.theta = 90-v_theta;

    v0VecRef.current.rotation.z = v_theta*Math.PI/180;

    fromTheta = 0;
    toTheta = v_theta;
    setToAngle(v_theta);

    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    ball2Ref.current.position.x = startPosition.x;
    ball2Ref.current.position.y = startPosition.y;
    
  }

  /*==================================================================*/
  const resetPositions = () => {
    for (let i=0; i<numStars; i++) {
      positions[i*3 + 0] = startPosition.x;
      positions[i*3 + 1] = startPosition.y;
      positions[i*3 + 2] = startPosition.z;
    }
    for (let i=0; i<numStars; i++) {
      positions2[i*3 + 0] = startPosition.x;
      positions2[i*3 + 1] = startPosition.y;
      positions2[i*3 + 2] = startPosition.z-0.01;
    }
  }

  /*==================================================================*/
  const setPositionsOfRelated = (u, theta, gravity, time) => {    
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

  return (
    <>
      <BoxFloor ></BoxFloor>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} position={[0,-3,0]} scale={ballScale} color={'#85e085'} ></Ball>

      {/*=== Second ball ===*/}
      <Ball ref={ball2Ref} position={[0,-3,0]} scale={ballScale} color={'#ffa64d'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={90-toAngle} ref={trackParabolicLineMaxRef} displacementFactor={displacementFactor} size={0.12} color={'#1affa3'}></TrackParabolicLines>
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={toAngle} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.15} color={'#ff00ff'}></TrackParabolicLines>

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
      <Arrow2D ref={v0VecRef} visible={v0VectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale} theta={60} color={'#66ffcc'} > </Arrow2D>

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

      {/*=== Angle ===*/}
      <Angle ref={angleRef} visible={angleVisible} origin={[startPosition.x,startPosition.y,startPosition.z-0.001]} hasLabel={true} fromTheta={fromTheta} toTheta={toAngle} labelDiv={<div>{toAngle}</div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>

    </>

  );
};

export default Lesson;
