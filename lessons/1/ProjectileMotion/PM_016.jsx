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
import Cylinder from '../../common/Cylinder';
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
let v_captionVisible = false;
let v_diffLineVisible = false;

let v0Scale = 3;

let caption = [<></>];
let captionWidth = 400;
let captionPosition = [0,3,0];

let displacement = 13;
let canStartPosition = new THREE.Vector3(-7 + displacement*Math.cos(v_theta*Math.PI/180), floorLevel + floorThickness/2 + ballScale + displacement*Math.sin(v_theta*Math.PI/180), 0);

const canColor = 0x66ffcc;
const canRedColor = 0xff0000;

const timeTaken = getFlightTime(v_u, v_theta, _gravity);  

function Lesson (props) {

  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [captionVisible, setCaptionVisible] = useState(false);  
  const [dummyCount, setDummyCount] = useState(0);  

  const ballRef = useRef();
  const v0VecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const trackStraightLineRef = useRef();
  const floorRef = useRef();
  const canRef = useRef();
  const diffLineRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: 0, max: timeTaken, step: 0.01, onChange: (value) => onTimeChange(value)},
    speed: {value: v_u, min: 22, max: 40, step: 1, onChange: (value) => onVelocityChange(value)},
    opacity: {value: v_opacity, min: 0, max: 1, step: 0.1, onChange: (value) => onOpacityChange(value), render: () => props.mode === 1},
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "v0 vec": {value: v_v0VectorVisible, onChange: (value) => onV0VectorVisibleChange(value), render: () => props.mode === 1},
    "caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1},
    "diff Line": {value: v_diffLineVisible, onChange: (value) => onDiffLineVisibleChange(value), render: () => props.mode === 1},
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
      setPositionsOfRelated(_gravity, ballRef.currentTime);

    }

    const canAnimate = (canRef.currentTime<=canRef.totalTimeTaken) ? true : false;
    if (!canAnimate) {canRef.animate = false}
    if (canAnimate) {canRef.currentTime += delta} 
    if (canRef.current && canAnimate && canRef.animate) {
      canRef.current.position.y = canRef.startPosition.y - (0.5*_gravity*canRef.currentTime*canRef.currentTime)/displacementFactor;  
    }

    const ballPos = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, 0);
    const canPos = new THREE.Vector3(canRef.current.position.x, canRef.current.position.y, 0);

    posBasedColor(ballPos,canPos);

  },[]);

  /*==================================================================*/
  const scene1 = () => {

    _gravity = 0;

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    canRef.current.position.x = canStartPosition.x;
    canRef.current.position.y = canStartPosition.y;

    floorRef.current.visible = true;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    /*=== animation params ===*/
    canRef.animate = false;
    canRef.currentTime = 0;
    canRef.startPosition = new THREE.Vector3(canStartPosition.x, canStartPosition.y, canStartPosition.z);

    /*=== caption ===*/
    caption = []
    captionWidth = 250;
    captionPosition = [-4,3,0];

    setPositionsOfRelated(_gravity, 0);

    /*=== visible ===*/
    setRefVisibility([ballRef, trackStraightLineRef, v0VecRef, canRef],true);
    setRefVisibility([trackParabolicLineRef, diffLineRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);

  }

  /*==================================================================*/
  const scene2 = () => {

    _gravity = 10;

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    canRef.current.position.x = canStartPosition.x;
    canRef.current.position.y = canStartPosition.y;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    /*=== animation params ===*/
    canRef.animate = false;
    canRef.currentTime = 0;
    canRef.startPosition = new THREE.Vector3(canStartPosition.x, canStartPosition.y, canStartPosition.z);
    
    /*=== caption ===*/
    caption = [
      <div style={{color: 'black', fontSize: 24}}><MathJaxContext><MathJax inline dynamic>{`\
        \\begin{aligned}
        \\text{y-displacement} &= \\frac{1}{2} g t^2 \\\\
      \\end{aligned}
      \
    `}</MathJax></MathJaxContext></div>,
    ]
    captionWidth = 350;
    captionPosition = [-4,3,0];

    setPositionsOfRelated(_gravity, 0);

    /*=== visible ===*/
    setRefVisibility([ballRef, trackStraightLineRef, v0VecRef, trackParabolicLineRef],true);
    setRefVisibility([diffLineRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);

  }


  /*==================================================================*/
  const scenePractice = () => {

    _gravity = 10;

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    canRef.current.position.x = canStartPosition.x;
    canRef.current.position.y = canStartPosition.y;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    /*=== animation params ===*/
    canRef.animate = false;
    canRef.currentTime = 0;
    canRef.startPosition = new THREE.Vector3(canStartPosition.x, canStartPosition.y, canStartPosition.z);
    
    /*=== caption ===*/
    caption = [<div style={{color: 'black', fontSize: 24}}>The parablic path of the projectile is due to <strong style={{color: 'red'}}>gravity</strong></div>]
    captionWidth = 400;
    captionPosition = [4,3,0];

    setPositionsOfRelated(_gravity, 0);

    /*=== visible ===*/
    setRefVisibility([ballRef, trackStraightLineRef, v0VecRef, trackParabolicLineRef],true);
    setRefVisibility([diffLineRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);

  }

  /*==================================================================*/
  const launchProjectile = () => {        
    ballRef.currentTime = 0;
    //ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);
    ballRef.totalTimeTaken = displacement*displacementFactor / v_u;
    ballRef.animate = true;
    ballRef.positionIndex = 0;

    canRef.currentTime = 0;
    canRef.totalTimeTaken = displacement*displacementFactor / v_u;
    canRef.animate = true;

  }

  /*==================================================================*/
  const onTimeChange = (value) => {
    v_time = value;
    ballRef.time = v_time;
    const pos = getPosAtTime (v_u, v_theta, _gravity, v_time);

    ballRef.current.position.x = startPosition.x + pos.x/displacementFactor;
    ballRef.current.position.y = startPosition.y + pos.y/displacementFactor;
    const ballPos = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, 0);

    let yDisp = 0.5*_gravity*v_time*v_time;
    canRef.current.position.y = canStartPosition.y - yDisp/displacementFactor;
    if ((canRef.current.position.y - 1) < floorLevel) {
      canRef.current.position.y = floorLevel + 1;
    }    
    const canPos = new THREE.Vector3(canRef.current.position.x, canRef.current.position.y, 0);
    
    posBasedColor(ballPos,canPos);

    setPositionsOfRelated(_gravity, v_time);  
  }

  /*==================================================================*/
  const setPositionsOfRelated = (gravity, time) => {    

    diffLineRef.current.position.x = ballRef.current.position.x;
    diffLineRef.current.position.y = ballRef.current.position.y;
    diffLineRef.current.scale.x = Math.abs(0.5*gravity*time*time/displacementFactor);

  }

  /*==================================================================*/
  const onVelocityChange = (value) => {
    v_u = value;
    ballRef.u = v_u;

    ballRef.totalTimeTaken = displacement*displacementFactor / v_u;
    canRef.totalTimeTaken = displacement*displacementFactor / v_u;

    setDummyCount(dummyCount => {return dummyCount+1});    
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

  /*==================================================================*/
  const onDiffLineVisibleChange = (value) => {
    v_diffLineVisible = value;
    diffLineRef.current.visible = value;
  }

  /*==================================================================*/
  const posBasedColor = (ballPos, canPos) => {
    if (ballPos.distanceTo(canPos) < 0.3) {
      canRef.current.children[0].material.color.set(canRedColor);
    } else {
      canRef.current.children[0].material.color.set(canColor);
    }
  }

  return (
    <>
      <BoxFloor ref={floorRef} position={[0,floorLevel,0]}></BoxFloor>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} position={[0,-3,0]} scale={ballScale} color={'#85e085'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={v_theta} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.1} dummyCount={dummyCount}></TrackParabolicLines>
      {/*=== Track for ball in straight line ===*/}
      <TrackStraightLines visible={true} segments={[[startPosition.x, startPosition.y, startPosition.z],[startPosition.x+v_u*Math.cos(v_theta*Math.PI/180), startPosition.y+v_u*Math.sin(v_theta*Math.PI/180), 0]]} ref={trackStraightLineRef}></TrackStraightLines>

      {/*=== V0 vector ===*/}
      <Arrow2D ref={v0VecRef} visible={v0VectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale} theta={30} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>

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

      {/*=== Dropping Can ===*/}
      <Cylinder ref={canRef} visible={true} opacity={0.9} position={[canStartPosition.x,canStartPosition.y,canStartPosition.z]} scale={1} color={canColor} radius={0.5} height={1}> </Cylinder>

      {/*=== Dashed line for reference line connecting balls ===*/}
      <LineDashed ref={diffLineRef} visible={v_diffLineVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={1} angle={90} color={'#66ffcc'} hasLabel={false} lineWidth={0.06}> </LineDashed>

    </>

  );
};

export default Lesson;
