import React, {useState, useEffect, useRef, Suspense} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber'
import {useControls,button } from 'leva';
import {getFlightTime} from './common/UtilityFunctions'
import {setRefVisibility} from '../../common/Utilities';
import BoxFloor from '../../common/BoxFloor';
import Ball from '../../common/Ball';
import Arrow2D from '../../common/Arrow2D';
import TrackParabolicLines from '../../common/TrackParabolicLines';
import LineDashed from '../../common/LineDashed';
import Caption from '../../common/Caption';
import SimpleCart from '../../common/SimpleCart';

/*=== set for positioning ===*/
const floorLevel = -3;
const floorThickness = 0.5;
let ballScale = 0.3;

/*=== constants ===*/
const wheelRadius = 0.3;
const cartPosition = new THREE.Vector3(-7, floorLevel + floorThickness/2 + 0.5, 0);
let startPosition = new THREE.Vector3(-7, floorLevel + floorThickness/2 + 2*wheelRadius + ballScale, 0);
const _gravity = 10;
const displacementFactor = 3.5;

/*=== variables ===*/
let v_u = 20;
let v_theta = 60;
let v_time = 0;
let v_opacity = 1;
let v_cart = 10;
let v_0y = 17;
let v_0y_original = 17;
let v_v0VectorVisible = false;
let v_v0xVectorVisible = false;
let v_v0yVectorVisible = false;
let v_vxVectorVisible = false;
let v_captionVisible = false;
let v_cartVectorVisible = false;

let v0Scale = 3;
let v0xScale = 3*Math.cos(v_theta*Math.PI/180);
let v0yScale = 3*Math.sin(v_theta*Math.PI/180);

let caption = [<></>];
let captionWidth = 400;
let captionPosition = [0,3,0];

function Lesson (props) {

  const [v0VectorVisible, setV0VectorVisible] = useState(false);  
  const [v0xVectorVisible, setV0xVectorVisible] = useState(true);  
  const [v0yVectorVisible, setV0yVectorVisible] = useState(true);  
  const [vxVectorVisible, setVxVectorVisible] = useState(false);  
  const [captionVisible, setCaptionVisible] = useState(false);  
  const [lineDashedVisible, setlineDashedVisible] = useState(true);
  const [cartVectorVisible, setCartVectorVisible] = useState(true);
  const [yScale, setYScale] = useState(v0yScale);
  const [v0Theta, setV0Theta] = useState(60);

  const ballRef = useRef();
  const v0VecRef = useRef();
  const v0xVecRef = useRef();
  const v0yVecRef = useRef();
  const vxVecRef = useRef();
  const captionRef = useRef();
  const trackParabolicLineRef = useRef();
  const lineDashedRef = useRef();
  const cartRef = useRef();
  const cartVecRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    time: {value: v_time, min: -1, max: 6.0, step: 0.01, onChange: (value) => onTimeChange(value)},
    opacity: {value: v_opacity, min: 0, max: 1, step: 0.1, onChange: (value) => onOpacityChange(value)},
    v0y: {value: v_0y, min: 10, max: 21, step: 1, onChange: (value) => onV0yChange(value)},
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "v0 vec": {value: v_v0VectorVisible, onChange: (value) => onV0VectorVisibleChange(value), render: () => props.mode === 1},
    "v0x vec": {value: v_v0xVectorVisible, onChange: (value) => onV0xVectorVisibleChange(value), render: () => props.mode === 1},
    "v0y vec": {value: v_v0yVectorVisible, onChange: (value) => onV0yVectorVisibleChange(value), render: () => props.mode === 1},
    "vx vec": {value: v_vxVectorVisible, onChange: (value) => onVxVectorVisibleChange(value), render: () => props.mode === 1},
    "vcart vec": {value: v_cartVectorVisible, onChange: (value) => onCartVectorVisibleChange(value), render: () => props.mode === 1},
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
      const gravity = (ballRef.theta === 0 || ballRef.currentTime < 0) ? 0 : _gravity;
      ballRef.current.position.y = (ballRef.currentTime < 0) ? startPosition.y : startPosition.y + (ballRef.u*Math.sin(ballRef.theta*Math.PI/180)*ballRef.currentTime - 0.5*gravity*ballRef.currentTime*ballRef.currentTime)/displacementFactor;      
      ballRef.current.position.x = ballRef.startPosition.x + (ballRef.u*Math.cos(ballRef.theta*Math.PI/180)*ballRef.currentTime)/displacementFactor;      

      cartRef.current.position.x = cartPosition.x + cartRef.u*ballRef.currentTime/displacementFactor;            
      cartVecRef.current.position.x = cartRef.current.position.x + 1;

      /*=== set positions of vel vector, angles ===*/
      setPositionsOfRelated(v_u, v_theta, _gravity, ballRef.currentTime);

    }

  },[]);

  /*==================================================================*/
  const scene1 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;

    cartRef.current.position.x = cartPosition.x;
    cartRef.current.position.y = cartPosition.y;

    cartVecRef.current.position.x = cartRef.current.position.x + 1;
    cartVecRef.current.position.y = cartRef.current.position.y;

    /*=== animation params ===*/
    v_u = 10;
    v_theta = 0;
    ballRef.u = v_cart;
    ballRef.theta = 0;
    ballRef.animate = false;
    ballRef.currentTime = -1;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    cartRef.u = v_cart;

    /*=== caption ===*/
    caption = [<></>]

    /*=== visible ===*/
    setRefVisibility([ballRef, cartRef],true);
    setRefVisibility([lineDashedRef, vxVecRef, cartVecRef, trackParabolicLineRef, v0VecRef, v0xVecRef, v0yVecRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setVxVectorVisible(false);
    setCaptionVisible(false);
    setCartVectorVisible(false);

  }

  /*==================================================================*/
  const scene2 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;

    cartRef.current.position.x = cartPosition.x;
    cartRef.current.position.y = cartPosition.y;

    cartVecRef.current.position.x = cartRef.current.position.x + 1;
    cartVecRef.current.position.y = cartRef.current.position.y;

    /*=== animation params ===*/
    v_theta = Math.atan(v_0y/v_cart) * 180/Math.PI;
    v_u = Math.sqrt(v_cart*v_cart + v_0y*v_0y);

    ballRef.u = v_u;    
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = -1;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    cartRef.u = v_cart;

    /*=== caption ===*/
    caption = [<></>]

    /*=== visible ===*/
    setRefVisibility([ballRef, cartRef, trackParabolicLineRef],true);
    setRefVisibility([lineDashedRef, vxVecRef, cartVecRef, v0VecRef, v0xVecRef, v0yVecRef],false)

    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(false);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setVxVectorVisible(false);
    setCaptionVisible(false);
    setCartVectorVisible(false);

  }

  /*==================================================================*/
  const scene3 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;

    cartRef.current.position.x = cartPosition.x;
    cartRef.current.position.y = cartPosition.y;

    cartVecRef.current.position.x = cartRef.current.position.x + 1;
    cartVecRef.current.position.y = cartRef.current.position.y;

    /*=== animation params ===*/
    v_theta = Math.atan(v_0y/v_cart) * 180/Math.PI;
    v_u = Math.sqrt(v_cart*v_cart + v_0y*v_0y);

    ballRef.u = v_u;    
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = -1;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    cartRef.u = v_cart;

    /*=== caption ===*/
    caption = [<></>]

    /*=== visible ===*/
    setRefVisibility([ballRef, cartRef, trackParabolicLineRef, vxVecRef, cartVecRef, v0VecRef, v0yVecRef],true);
    setRefVisibility([lineDashedRef,  v0xVecRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setV0xVectorVisible(false);
    setV0yVectorVisible(true);
    setVxVectorVisible(true);
    setCaptionVisible(false);
    setCartVectorVisible(true);

  }

  /*==================================================================*/
  const scene4 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;

    cartRef.current.position.x = cartPosition.x;
    cartRef.current.position.y = cartPosition.y;

    cartVecRef.current.position.x = cartRef.current.position.x + 1;
    cartVecRef.current.position.y = cartRef.current.position.y;

    /*=== animation params ===*/
    v_theta = Math.atan(v_0y/v_cart) * 180/Math.PI;
    v_u = Math.sqrt(v_cart*v_cart + v_0y*v_0y);

    v_u = 25;
    ballRef.u = v_u;    
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = -1;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    cartRef.u = v_cart;

    /*=== caption ===*/
    caption = [<></>]

    /*=== visible ===*/
    setRefVisibility([ballRef, cartRef, trackParabolicLineRef, vxVecRef, cartVecRef, v0VecRef],true);
    setRefVisibility([lineDashedRef,  v0xVecRef, v0yVecRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setV0xVectorVisible(false);
    setV0yVectorVisible(false);
    setVxVectorVisible(true);
    setCaptionVisible(false);
    setCartVectorVisible(true);

  }

  /*==================================================================*/
  const scenePractice = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;

    cartRef.current.position.x = cartPosition.x;
    cartRef.current.position.y = cartPosition.y;

    cartVecRef.current.position.x = cartRef.current.position.x + 1;
    cartVecRef.current.position.y = cartRef.current.position.y;

    /*=== animation params ===*/
    v_theta = Math.atan(v_0y/v_cart) * 180/Math.PI;
    v_u = Math.sqrt(v_cart*v_cart + v_0y*v_0y);

    ballRef.u = v_u;    
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = -1;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);

    cartRef.u = v_cart;

    /*=== caption ===*/
    caption = [<></>]

    /*=== visible ===*/
    setRefVisibility([ballRef, cartRef, trackParabolicLineRef, vxVecRef, v0VecRef, v0yVecRef],true);
    setRefVisibility([lineDashedRef, cartVecRef, v0xVecRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setV0VectorVisible(true);
    setV0xVectorVisible(false);
    setV0yVectorVisible(true);
    setVxVectorVisible(true);
    setCaptionVisible(false);
    setCartVectorVisible(false);

  }

  /*==================================================================*/
  const launchProjectile = () => {        
    ballRef.currentTime = -1;
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);
    if (ballRef.theta === 0) {
      ballRef.totalTimeTaken = 4;
    }
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = true;
    ballRef.positionIndex = 0;

    setV0();
    //setVelVectorVisible(false);
  }

  /*==================================================================*/
  const onTimeChange = (value) => {
    v_time = value;
    ballRef.time = v_time;
    const gravity = (ballRef.theta === 0) ? 0 : _gravity;

    ballRef.current.position.y = (v_time < 0) ? startPosition.y : startPosition.y + (v_u*Math.sin(v_theta*Math.PI/180)*v_time - 0.5*gravity*v_time*v_time)/displacementFactor;      
    if (ballRef.current.position.y < startPosition.y) {
      ballRef.current.position.y = startPosition.y;
    }
    ballRef.current.position.x = startPosition.x + (v_u*Math.cos(v_theta*Math.PI/180)*v_time)/displacementFactor;      

    cartRef.current.position.x = cartPosition.x + v_cart*v_time/displacementFactor;            
    cartVecRef.current.position.x = cartRef.current.position.x + 1;

    setPositionsOfRelated(v_u, v_theta, _gravity, v_time);  
  }

  /*==================================================================*/
  const setPositionsOfRelated = (u, theta, gravity, time) => {

    vxVecRef.current.position.x = ballRef.current.position.x;
    vxVecRef.current.position.y = ballRef.current.position.y;

    //cartRef.current.position.x = ballRef.current.position.x;      
    //cartVecRef.current.position.x = cartRef.current.position.x + 1;

    lineDashedRef.current.position.x = ballRef.current.position.x;
    lineDashedRef.current.position.y = ballRef.current.position.y;
    lineDashedRef.current.scale.x = Math.abs(ballRef.current.position.y - startPosition.y);

  }

  /*==================================================================*/
  const onOpacityChange = (value) => {
    v_opacity = value;
    ballRef.current.material.opacity = v_opacity;    
    ballRef.current.material.transparent = true;
  }

  /*==================================================================*/
  const onV0yChange = (value) => {
    v_0y = value;

    v_theta = Math.atan(v_0y/v_cart) * 180/Math.PI;
    v_u = Math.sqrt(v_cart*v_cart + v_0y*v_0y);

    setYScale(3*v_0y/v_0y_original);
    v0yScale = 3*v_0y/v_0y_original;
    setV0();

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
  const onVxVectorVisibleChange = (value) => {
    v_vxVectorVisible = value;
    vxVecRef.current.visible = value;
    setVxVectorVisible(value);
  }

  /*==================================================================*/
  const onCartVectorVisibleChange = (value) => {
    v_cartVectorVisible = value;
    cartVecRef.current.visible = value;
    setCartVectorVisible(value);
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
  const setV0 = () => {
    v0Scale = Math.sqrt(v0xScale*v0xScale + v0yScale*v0yScale);

    const scaleDiv = v0yScale/v0xScale;
    console.log('scaleDiv',scaleDiv);

    setV0Theta(Math.atan(v0yScale/v0xScale)*180/Math.PI);

  }

  return (
    <>
      <BoxFloor visible={true}></BoxFloor>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} position={[0,-3,0]} scale={ballScale} color={'#85e085'} ></Ball>

      {/*=== Track for main ball ===*/}
      <TrackParabolicLines visible={true} startPosition={startPosition} u={v_u} theta={v_theta} ref={trackParabolicLineRef} displacementFactor={displacementFactor} size={0.1}></TrackParabolicLines>

      {/*=== V0 vector ===*/}
      <Arrow2D ref={v0VecRef} visible={v0VectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0Scale} theta={v0Theta} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0</sub></div>}> </Arrow2D>
      <Arrow2D ref={v0xVecRef} visible={v0xVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0xScale} theta={0} color={'red'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0x</sub></div>}> </Arrow2D>
      <Arrow2D ref={v0yVecRef} visible={v0yVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={yScale} theta={90} color={'green'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>0y</sub></div>}> </Arrow2D>

      {/*=== Vx vector ===*/}
      <Arrow2D ref={vxVecRef} visible={vxVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v0xScale} theta={0} color={'red'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>x</sub></div>}> </Arrow2D>

      {/*=== cart vector ===*/}
      <Arrow2D ref={cartVecRef} visible={cartVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={1.5} theta={0} color={'red'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v<sub>cart</sub></div>}> </Arrow2D>

      {/*=== Dashed line for reference line connecting ball to cart ===*/}
      <LineDashed ref={lineDashedRef} visible={lineDashedVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={1} angle={270} color={'#66ffcc'} hasLabel={false} > </LineDashed>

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

      {/*=== Cart ===*/}
      <SimpleCart ref={cartRef} position={[cartPosition.x,cartPosition.y,cartPosition.z]}></SimpleCart>  


    </>

  );
};

export default Lesson;
