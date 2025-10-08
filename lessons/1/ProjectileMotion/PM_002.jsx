import React, {useState, useEffect, useRef} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame  } from '@react-three/fiber'
import {useControls,button } from 'leva';
import {getFlightTime, getThetaAtTime, getPosAtTime} from './common/UtilityFunctions'
import {setRefVisibility} from '../../common/Utilities';
import BoxFloor from '../../common/BoxFloor';
import Ball from '../../common/Ball';
import Arrow2D from '../../common/Arrow2D';
import TrackParabolicLines from '../../common/TrackParabolicLines';
import LineDashed from '../../common/LineDashed';
import Angle from '../../common/Angle';
import Caption from '../../common/Caption';

/*=== constants ===*/
const startPosition = new THREE.Vector3(-7, -2, 0);
const _gravity = 10;
const displacementFactor = 3.5;

/*=== variables ===*/
let v_u = 20;
let v_theta = 60;
let v_time = 0;
let v_opacity = 1;
let v_velVectorVisible = false;
let v_v0VectorVisible = false;
let v_v0xVectorVisible = false;
let v_v0yVectorVisible = false;
let v_captionVisible = false;

let fromTheta = 0;
let toTheta = 60;
let v0Scale = 3;
let v0xScale = 3*Math.cos(v_theta*Math.PI/180);
let v0yScale = 3*Math.sin(v_theta*Math.PI/180);

let caption = [<></>];

function Lesson (props) {

  const [velVectorVisible, setVelVectorVisible] = useState(false);  
  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [v0xVectorVisible, setV0xVectorVisible] = useState(true);  
  const [v0yVectorVisible, setV0yVectorVisible] = useState(true);  
  const [captionVisible, setCaptionVisible] = useState(false);  
  const [lineDashedVisible, setlineDashedVisible] = useState(true);
  const [angleVisible, setAngleVisible] = useState(true);
  const [toAngle, setToAngle] = useState(toTheta);

  const ballRef = useRef();
  const velVecRef = useRef();
  const v0VecRef = useRef();
  const v0xVecRef = useRef();
  const v0yVecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const lineDashedRef = useRef();
  const angleRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: 0, max: 3.46, step: 0.01, onChange: (value) => onTimeChange(value)},
    opacity: {value: v_opacity, min: 0, max: 1, step: 0.1, onChange: (value) => onOpacityChange(value)},
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "vel vec": {value: v_velVectorVisible, onChange: (value) => onVelVectorVisibleChange(value), render: () => props.mode === 1},
    "v0 vec": {value: v_v0VectorVisible, onChange: (value) => onV0VectorVisibleChange(value), render: () => props.mode === 1},
    "v0x vec": {value: v_v0xVectorVisible, onChange: (value) => onV0xVectorVisibleChange(value), render: () => props.mode === 1},
    "v0y vec": {value: v_v0yVectorVisible, onChange: (value) => onV0yVectorVisibleChange(value), render: () => props.mode === 1},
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

    velVecRef.current.position.x = ballRef.current.position.x;
    velVecRef.current.position.y = ballRef.current.position.y;
    velVecRef.current.rotation.z = v_theta*Math.PI/180;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    /*=== caption ===*/
    caption = [<></>]

    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, v0VecRef],true);
    setRefVisibility([velVecRef,  v0xVecRef, v0yVecRef, lineDashedRef, angleRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setVelVectorVisible(false);
    setAngleVisible(false);
    setCaptionVisible(false);

  }

  /*==================================================================*/
  const scene2 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    velVecRef.current.position.x = ballRef.current.position.x;
    velVecRef.current.position.y = ballRef.current.position.y;
    velVecRef.current.rotation.z = v_theta*Math.PI/180;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    
    /*=== caption ===*/
    caption = [<div style={{color: 'black', fontSize: 24}}>The velocity of a projectile keeps changing in <strong style={{color: 'red'}}>magnitude</strong> and <strong style={{color: 'red'}}>direction</strong>. It is always <strong style={{color: 'blue'}}>tangential</strong> to the path.</div>]

    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, velVecRef],true);
    setRefVisibility([v0VecRef, v0xVecRef, v0yVecRef, lineDashedRef, angleRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setVelVectorVisible(true);
    setAngleVisible(false);
    setCaptionVisible(false);

  }

  /*==================================================================*/
  const scene3 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;
    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    /*=== caption ===*/
    caption = [<div style={{color: 'black', fontSize: 24}}>The velocity vector is horizontal at the top most point of its flight.</div>]

    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, velVecRef, lineDashedRef, angleRef],true);
    setRefVisibility([v0VecRef, v0xVecRef, v0yVecRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setVelVectorVisible(true);
    setAngleVisible(true);
    setCaptionVisible(false);

  }

  /*==================================================================*/
  const scene4 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    velVecRef.current.position.x = ballRef.current.position.x;
    velVecRef.current.position.y = ballRef.current.position.y;
    velVecRef.current.rotation.z = v_theta*Math.PI/180;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    /*=== caption ===*/
    caption = [<div style={{color: 'black', fontSize: 24}}>We can simplify the analysis of the flight by working <strong style={{color: 'red'}}> independently</strong> along each axis.</div>]

    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, v0VecRef, v0xVecRef, v0yVecRef],true);
    setRefVisibility([velVecRef, lineDashedRef, angleRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setV0xVectorVisible(true);
    setV0yVectorVisible(true);
    setVelVectorVisible(false);
    setAngleVisible(false);
    setCaptionVisible(false);

  }

  /*==================================================================*/
  const scenePractice = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;
    setPositionsOfRelated(v_u, v_theta, _gravity, 0);

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    /*=== caption ===*/
    caption = [<div style={{color: 'black', fontSize: 24}}>The velocity vector is horizontal at the top most point of its flight.</div>]

    /*=== visible ===*/
    setRefVisibility([ballRef, trackParabolicLineRef, velVecRef, lineDashedRef, angleRef],true);
    setRefVisibility([v0VecRef, v0xVecRef, v0yVecRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setVelVectorVisible(true);
    setAngleVisible(true);
    setCaptionVisible(false);

  }

  /*==================================================================*/
  const launchProjectile = () => {        
    ballRef.currentTime = 0;
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);
    ballRef.animate = true;
    ballRef.positionIndex = 0;

    //setVelVectorVisible(false);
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

    velVecRef.current.position.x = ballRef.current.position.x;
    velVecRef.current.position.y = ballRef.current.position.y;

    const angle = getThetaAtTime(u, theta, gravity, time);
    velVecRef.current.rotation.z = angle * Math.PI/180;

    lineDashedRef.current.position.x = ballRef.current.position.x;
    lineDashedRef.current.position.y = ballRef.current.position.y;

    if (angleRef.current) {
      angleRef.current.position.x = ballRef.current.position.x;
      angleRef.current.position.y = ballRef.current.position.y;  
    }
    toTheta = angle;
    setToAngle(angle);

  }

  /*==================================================================*/
  const onOpacityChange = (value) => {
    v_opacity = value;
    ballRef.current.material.opacity = v_opacity;    
    ballRef.current.material.transparent = true;
  }


  /*==================================================================*/
  const onVelVectorVisibleChange = (value) => {
    v_velVectorVisible = value;
    velVecRef.current.visible = value;
    setVelVectorVisible(value);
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

  return (
    <>
      <BoxFloor ></BoxFloor>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} position={[0,-2,0]} scale={0.2} color={'#85e085'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={v_theta} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.1}></TrackParabolicLines>

      {/*=== Velocity vector ===*/}
      <Arrow2D ref={velVecRef} visible={velVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={1.5} theta={60} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v</div>}> </Arrow2D>

      {/*=== V0 vector ===*/}
      <Arrow2D ref={v0VecRef} visible={v0VectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale} theta={60} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>
      <Arrow2D ref={v0xVecRef} visible={v0xVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0xScale} theta={0} color={'red'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0x</sub></div>}> </Arrow2D>
      <Arrow2D ref={v0yVecRef} visible={v0yVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0yScale} theta={90} color={'green'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0y</sub></div>}> </Arrow2D>

      {/*=== Dashed line for angle display ===*/}
      <LineDashed ref={lineDashedRef} visible={lineDashedVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={1} theta={0} color={'#66ffcc'} hasLabel={false} > </LineDashed>

      {/*=== Angle ===*/}
      <Angle ref={angleRef} visible={angleVisible} origin={[startPosition.x,startPosition.y,startPosition.z]} hasLabel={true} fromTheta={fromTheta} toTheta={toAngle} labelDiv={<div><img src="/images/symbols/alpha.png" width="20" height="20" ></img></div>} radiusOffset={0.6} labelStyle={{opacity: 0.7}}> </Angle>

      {/*=== Height Dimension ===*/}
      <Caption
        ref={captionRef}
        minWidth={600}
        center={true}
        headerDiv={null}
        style={{visibility: (captionVisible) ? 'visible' : 'hidden'}}
        labelDiv={caption}
      />

    </>

  );
};

export default Lesson;
