import React, {useState, useEffect, useRef, Suspense} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber'
import {useControls,button } from 'leva';
import {getFlightTime, getFlightTimeHeight, getPosAtTime, getFlightRange, getFlightRangeHeight} from './common/UtilityFunctions'
import {setRefVisibility} from '../../common/Utilities';
import BoxFloor from '../../common/BoxFloor';
import Ball from '../../common/Ball';
import Arrow2D from '../../common/Arrow2D';
import TrackParabolicLines from '../../common/TrackParabolicLines';
import Caption from '../../common/Caption';
import LineDashed from '../../common/LineDashed';

/*=== set for positioning ===*/
const floorLevel = -3;
const floorThickness = 0.5;
let ballScale = 0.3;

/*=== constants ===*/
let towerHeight = 3;
let startPosition = new THREE.Vector3(-7, floorLevel + floorThickness/2 + ballScale, 0);
let startPosition2 = new THREE.Vector3(-7, floorLevel + floorThickness/2 + ballScale + towerHeight, 0);
const _gravity = 10;
const displacementFactor = 3.5;

/*=== variables ===*/
let v_u = 20;
let v_theta = 45;
let v_time = 0;
let v_opacity = 1;
let v_v0VectorVisible = false;
let v_captionVisible = false;
let v_dashedLineVisible = false;

let v0Scale = 3;

let caption = [<></>];
let captionWidth = 400;
let captionPosition = [0,3,0];

const mathJaxConfig = {
  loader: { load: ["input/asciimath", "output/chtml"] }
};

function Lesson (props) {

  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [captionVisible, setCaptionVisible] = useState(false);  
  const [lineDashedVisible, setlineDashedVisible] = useState(true);

  const ballRef = useRef();
  const ball2Ref = useRef();
  const v0VecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const trackParabolicLine2Ref = useRef();
  const lineDashedRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: 0, max: 3.46, step: 0.01, onChange: (value) => onTimeChange(value)},
    opacity: {value: v_opacity, min: 0, max: 1, step: 0.1, onChange: (value) => onOpacityChange(value), render: () => props.mode === 1},
    "ref Line": {value: v_dashedLineVisible, onChange: (value) => onDashedLineVisibleChange(value), render: () => props.mode === 1},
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

      if (ballRef.current.position.y < startPosition.y) {
        ballRef.current.position.y = startPosition.y;
      }

    }

    const ball2Animate = (ball2Ref.currentTime<=ball2Ref.totalTimeTaken) ? true : false;
    if (!ball2Animate) {ball2Ref.animate = false}
    if (ball2Animate) {ball2Ref.currentTime += delta} 
    if (ball2Ref.current && ball2Animate && ball2Ref.animate) {
      ball2Ref.current.position.y = ball2Ref.startPosition.y + (ball2Ref.u*Math.sin(ball2Ref.theta*Math.PI/180)*ball2Ref.currentTime - 0.5*_gravity*ball2Ref.currentTime*ball2Ref.currentTime)/displacementFactor;      
      ball2Ref.current.position.x = ball2Ref.startPosition.x + (ball2Ref.u*Math.cos(ball2Ref.theta*Math.PI/180)*ball2Ref.currentTime)/displacementFactor;      
    }

  },[]);

  /*==================================================================*/
  const scene1 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    ball2Ref.current.position.x = startPosition2.x;
    ball2Ref.current.position.y = startPosition2.y;

    v0VecRef.current.rotation.z = v_theta*Math.PI/180;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);

    ball2Ref.u = v_u;
    ball2Ref.theta = v_theta;
    ball2Ref.animate = false;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(ball2Ref.current.position.x, ball2Ref.current.position.y, ball2Ref.current.position.z);
    ball2Ref.totalTimeTaken = getFlightTimeHeight(-towerHeight*displacementFactor, v_u, v_theta, _gravity);

    /*=== caption ===*/
    caption = [
      <div style={{color: 'black', fontSize: 24}}>
        <li><div style={{color: 'blue', display: 'inline'}}>Time of Flight</div> increases</li>
        <li><div style={{color: 'blue', display: 'inline'}}>Range </div> increases</li>
        <li><div style={{color: 'blue', display: 'inline'}}>Max Height</div> increases</li>
      </div>,
    ]
    captionWidth = 300;
    captionPosition = [5,3,0];

    lineDashedRef.current.position.x = startPosition2.x;
    lineDashedRef.current.position.y = startPosition2.y;
    lineDashedRef.current.scale.x = v_u*Math.cos(v_theta*Math.PI/180) * ballRef.totalTimeTaken / displacementFactor;

    /*=== visible ===*/
    setRefVisibility([ballRef, ball2Ref, v0VecRef, trackParabolicLineRef, trackParabolicLine2Ref],true);
    setRefVisibility([lineDashedRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setlineDashedVisible(false);

  }

  /*==================================================================*/
  const scenePractice = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    ball2Ref.current.position.x = startPosition2.x;
    ball2Ref.current.position.y = startPosition2.y;

    v0VecRef.current.rotation.z = v_theta*Math.PI/180;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);

    ball2Ref.u = v_u;
    ball2Ref.theta = v_theta;
    ball2Ref.animate = false;
    ball2Ref.currentTime = 0;
    ball2Ref.startPosition = new THREE.Vector3(ball2Ref.current.position.x, ball2Ref.current.position.y, ball2Ref.current.position.z);
    ball2Ref.totalTimeTaken = getFlightTimeHeight(-towerHeight*displacementFactor, v_u, v_theta, _gravity);

    /*=== caption ===*/
    caption = [
      <div style={{color: 'black', fontSize: 24}}>
        <li><div style={{color: 'blue', display: 'inline'}}>Time of Flight</div> increases</li>
        <li><div style={{color: 'blue', display: 'inline'}}>Range </div> increases</li>
        <li><div style={{color: 'blue', display: 'inline'}}>Max Height</div> increases</li>
      </div>,
    ]
    captionWidth = 300;
    captionPosition = [5,3,0];

    lineDashedRef.current.position.x = startPosition2.x;
    lineDashedRef.current.position.y = startPosition2.y;
    lineDashedRef.current.scale.x = v_u*Math.cos(v_theta*Math.PI/180) * ballRef.totalTimeTaken / displacementFactor;

    /*=== visible ===*/
    setRefVisibility([ballRef, ball2Ref, v0VecRef, trackParabolicLineRef, trackParabolicLine2Ref, lineDashedRef],true);
    setRefVisibility([],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setCaptionVisible(false);
    setlineDashedVisible(true);
    
  }

  /*==================================================================*/
  const launchProjectile = () => {        
    ballRef.currentTime = 0;
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);
    ballRef.animate = true;
    ballRef.positionIndex = 0;

    ball2Ref.currentTime = 0;
    ball2Ref.totalTimeTaken = getFlightTimeHeight(-towerHeight*displacementFactor, v_u, v_theta, _gravity);
    ball2Ref.animate = true;
    ball2Ref.positionIndex = 0;

  }

  /*==================================================================*/
  const onTimeChange = (value) => {
    v_time = value;
    ballRef.time = v_time;
    const pos = getPosAtTime (v_u, v_theta, _gravity, v_time);

    ballRef.current.position.x = startPosition.x + pos.x/displacementFactor;
    ballRef.current.position.y = startPosition.y + pos.y/displacementFactor;

    if (ballRef.current.position.y < startPosition.y) {
      ballRef.current.position.y = startPosition.y;
    }

    const range = getFlightRange(v_u, v_theta, _gravity);
    if (ballRef.current.position.x > startPosition.x + range/displacementFactor) {
      ballRef.current.position.x = startPosition.x + range/displacementFactor;
    }

    const pos2 = getPosAtTime (v_u, v_theta, _gravity, v_time);

    ball2Ref.current.position.x = startPosition2.x + pos2.x/displacementFactor;
    ball2Ref.current.position.y = startPosition2.y + pos2.y/displacementFactor;

    if (ball2Ref.current.position.y < startPosition2.y-towerHeight) {
      ball2Ref.current.position.y = startPosition2.y-towerHeight;
    }

    const range2 = getFlightRangeHeight(-towerHeight*displacementFactor, v_u, v_theta, _gravity);
    if (ball2Ref.current.position.x > startPosition2.x + range2/displacementFactor) {
      ball2Ref.current.position.x = startPosition2.x + range2/displacementFactor;
    }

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
  const onDashedLineVisibleChange = (value) => {
    v_dashedLineVisible = value;
    lineDashedRef.current.visible = value;
    setlineDashedVisible(value);
  }

  return (
    <>
      <BoxFloor ></BoxFloor>

      <BoxFloor size={[5,0.5,2]} position={[-8.5,0,0]} color={"#bf4040"}></BoxFloor>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} position={[0,-3,0]} scale={ballScale} color={'#85e085'} ></Ball>

      <Ball ref={ball2Ref} position={[0,0,0]} scale={ballScale} color={'#ffa64d'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={v_theta} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.1}></TrackParabolicLines>
      <TrackParabolicLines visible={true} startPosition={startPosition2} u={v_u} theta={v_theta} ref={trackParabolicLine2Ref} displacementFactor={displacementFactor} size={0.1} yDisplacement={-towerHeight*displacementFactor}></TrackParabolicLines>

      {/*=== V0 vector ===*/}
      <Arrow2D ref={v0VecRef} visible={v0VectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale} theta={60} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>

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

      {/*=== Dashed line for reference line connecting ball to cart ===*/}
      <LineDashed ref={lineDashedRef} visible={lineDashedVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={1} angle={0} color={'#66ffcc'} hasLabel={false} > </LineDashed>

    </>

  );
};

export default Lesson;
