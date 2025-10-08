import React, {useState, useEffect, useRef, Suspense} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame, useThree  } from '@react-three/fiber'
import {useControls,button,levaStore,folder } from 'leva';
import {MathJaxContext, MathJax} from 'better-react-mathjax'
import {setRefVisibility, scaleArrow2D, arrowVectorDisplay, tensionVectorRotate, setPulleyStringLength, positionBlockOnIncline, getBlockPointsOnIncline, getBlockPoints, forceVectorRotate, setSpringLength, dotDisplay, angleBetweenPoints2D, angleDisplay, updateAngle, arrowCurvedVectorDisplay, arrow3DVectorDisplay, scaleArrow3D} from '../../common/Utilities';
import Caption from '../../common/Caption';
import Dot from '../../common/Dot';
import Circle from '../../common/Circle';
import Arrow_3D from '../../common/Arrow_3D';
import RightHand from '../../common/RightHand';
import Ball from '../../common/Ball';
import { Line } from '@react-three/drei';
import Box from '../../common/Box';

/*=== set for positioning ===*/

/*=== constants ===*/
let startPosition = new THREE.Vector3(-3, -1.5, 0);

/*=== variables ===*/
let v_captionVisible = false;
let v_angMomVisible = false;
let v_handVisible = false;
let v_momentArmVisible = false;
let v_momVisible = false;
let v_oppSpin = false;
let v_planeVisible = false;
let v_time = 0;
let v_pos = 0;
let v_radius = 2.5;
let v_timeTaken = 9;
let v_omega = 2*Math.PI/v_timeTaken;

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            \\vec{L} &= \\vec{r} \\, \\times \\, \\vec{p} \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [5.5,2.5,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            \\vec{L_{\\parallel}} &= \\vec{r} sin\\theta \\, \\times \\, \\vec{p} \\\\
                                  &= (R)(mv)sin90 \\\\
                                  &= Rmv \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [5.5,2.5,0.03]
  },

]

function Lesson (props) {

  const [captionVisible, setCaptionVisible] = useState(false);  
  const [captionIdx, setCaptionIdx] = useState(1);  
  const [stringVisible, setStringVisible] = useState(false);  

  const captionRef = useRef();
  const dotRef = useRef();
  const dotLabelRef = useRef();
  const angMomRef = useRef();
  const angMomLabelRef = useRef();
  const handRef = useRef();
  const dirnLightRef = useRef();
  const radiusRef = useRef();
  const radiusLabelRef = useRef();
  const velRef = useRef();
  const velLabelRef = useRef();
  const ballRef = useRef();
  const ballLabelRef = useRef();
  const circleRef = useRef();
  const lineRef = useRef();
  const planeRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  useControls({
    "params": folder({  
      "1-time": {value: v_time, min: 0, max: v_timeTaken, step: 0.01, onChange: (value) => onTimeChange(value), label: "time"},
      "2-pos": {value: v_pos, min: 0, max: 2, step: 0.01, onChange: (value) => onPosChange(value), label: "pos"},
      "3-caption index": {
        value: 1, options: [1,2], onChange: (value) => onCaptionsIdxChange(value), render: () => props.mode === 1, label: "caption index"},    
      }),
    "show/hide": folder({  
      "1-caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1, label: "caption"},
      "2-moment arm": {value: v_momentArmVisible, onChange: (value) => onMomentArmVisibleChange(value), label: "moment arm"},
      "3-momentum": {value: v_momVisible, onChange: (value) => onMomVisibleChange(value), label: "momentum"},
      "4-L": {value: v_angMomVisible, onChange: (value) => onAngMomVisibleChange(value), label: "L"},
      "5-hand": {value: v_handVisible, onChange: (value) => onHandVisibleChange(value), label: "hand"},
      "6-opp spin": {value: v_oppSpin, onChange: (value) => onOppSpinChange(value), label: "opp spin"},
      "7-plane": {value: v_planeVisible, onChange: (value) => onPlaneVisibleChange(value), label: "plane"},
    }),
    "animations": folder({  
      "move": button(() => {moveBall()}),    
    })
  });


  // Initialize
  useEffect (() => {
        
    initializeParams();

    if (props.mode === 1) {
      scene1();
    } else {
      scenePractice();
    }

    return () => {
      levaStore.dispose(); // Clears all controls
    };    

  },[props.lessonPath])

  /*=== Animation in every frame ===*/
  useFrame ((state,delta) => {

    const ballAnimate = (ballRef.currentTime<=v_timeTaken) ? true : false;
    if (!ballAnimate) {ballRef.animate = false}
    if (ballAnimate) {ballRef.currentTime += delta} 
    if (ballRef.current && ballAnimate && ballRef.animate) {
      /*=== set positions of vel vector, angles ===*/
      v_time = Math.min(ballRef.currentTime,v_timeTaken);
      setPositionsOfRelated();
    }

  },[]);  

  /*==================================================================*/
  const initializeParams = () => {
    v_captionVisible = false;
    v_angMomVisible = false;
    v_handVisible = false;
    v_momentArmVisible = false;
    v_momVisible = false;
    v_oppSpin = false;
    v_planeVisible = false;
    v_time = 0;
    v_pos = 0;
    v_radius = 2.5;
    v_timeTaken = 9;
    v_omega = 2*Math.PI/v_timeTaken;
  }

  /*==================================================================*/
  const scene1 = () => {

    initializeParams();

    /*=== position ===*/
    circleRef.current.rotation.x = -90*Math.PI/180;

    setPositionsOfRelated();    

    /*=== animation params ===*/

    /*=== position ===*/

    //radiusRef.current.rotation.z = -90*Math.PI/180;
    //vel2Ref.current.rotation.z = 90*Math.PI/180;

    /*=== animation params ===*/

    /*=== visible ===*/
    setRefVisibility([],true);
    setRefVisibility([],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setStringVisible(true);
    setCaptionIdx(1);
    setCaptionVisible(false);

    setPositionsOfRelated ();
    
  }


  /*==================================================================*/
  const scenePractice = () => {

    scene1();
    
  }

  /*==================================================================*/
  const onCaptionsIdxChange = (value) => {
    setCaptionIdx(value);
  }

  /*==================================================================*/
  const onTimeChange = (value) => {
    v_time = value;    

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onPosChange = (value) => {
    v_pos = value;    

    setPositionsOfRelated();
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
  const onAngMomVisibleChange = (value) => {
    v_angMomVisible = value;

    arrow3DVectorDisplay(angMomRef, angMomLabelRef, v_angMomVisible);

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onHandVisibleChange = (value) => {
    v_handVisible = value;    

    handRef.current.visible = v_handVisible;
    dirnLightRef.current.visible = v_handVisible;

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onOppSpinChange = (value) => {
    v_oppSpin = value;    

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onPlaneVisibleChange = (value) => {
    v_planeVisible = value;    

    planeRef.current.visible = v_planeVisible;

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onMomentArmVisibleChange = (value) => {
    v_momentArmVisible = value;    

    arrow3DVectorDisplay(radiusRef, radiusLabelRef, v_momentArmVisible);

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onMomVisibleChange = (value) => {
    v_momVisible = value;    

    arrow3DVectorDisplay(velRef, velLabelRef, v_momVisible);    

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const moveBall = () => {        
    ballRef.animate = true;
    ballRef.currentTime = 0;    

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const setPositionsOfRelated = () => {

    let omega = (!v_oppSpin) ? v_omega : -v_omega;    

    const theta = omega*v_time;

    const pt2 = new THREE.Vector3(startPosition.x + v_radius*Math.cos(theta), startPosition.y, startPosition.z - v_radius*Math.sin(theta));

    ballRef.current.position.x = startPosition.x + v_radius*Math.cos(theta);
    ballRef.current.position.z = startPosition.z - v_radius*Math.sin(theta);

    dotRef.current.position.y = startPosition.y + v_pos;

    velRef.current.position.set(pt2.x,pt2.y,pt2.z);
    velRef.current.rotation.x = (omega >= 0) ? -Math.PI/2 : Math.PI/2;    
    velRef.current.rotation.z = (omega >= 0) ? theta : -theta;    

    const p1 = new THREE.Vector3(dotRef.current.position.x,dotRef.current.position.y,dotRef.current.position.z);
    const p2 = new THREE.Vector3(dotRef.current.position.x + Math.sqrt((v_radius-0.1)**2 + v_pos**2), dotRef.current.position.y, dotRef.current.position.z);
    const angleR = Math.atan2(v_radius,v_pos);
    radiusRef.current.position.set(dotRef.x,dotRef.y,dotRef.z);
    scaleArrow3D({ref: radiusRef, startPoint: p1, endPoint: p2});
    radiusRef.current.rotation.reorder('XYZ');
    radiusRef.current.rotation.x = 0;
    radiusRef.current.rotation.y = theta;
    radiusRef.current.rotation.z = -Math.PI/2+angleR - Math.PI/2;

    angMomRef.current.position.set (ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    angMomRef.current.rotation.reorder('XYZ');
    angMomRef.current.rotation.x = 0;
    angMomRef.current.rotation.y = theta;
    angMomRef.current.rotation.z = (omega >= 0) ? angleR-Math.PI/2 : angleR+Math.PI/2;

    lineRef.current.position.x = startPosition.x;
    lineRef.current.position.y = startPosition.y;
    lineRef.current.position.z = startPosition.z;
    lineRef.current.visible = (v_pos > 0.1);

    const height = Math.sqrt((v_radius-0.1)**2 + v_pos**2);
    const factor = (omega >= 0) ? 1 : -1;

    const pc1 = new THREE.Vector3(startPosition.x + (v_radius/2)*Math.cos(theta), startPosition.y, startPosition.z - (v_radius/2)*Math.sin(theta));
    const pc2 = new THREE.Vector3(pc1.x + factor*(1.5/2)*Math.cos(Math.PI/2+theta), pc1.y+v_pos/2, pc1.z - factor*(1.5/2)*Math.sin(Math.PI/2+theta));

    planeRef.current.position.set(pc2.x,pc2.y,pc2.z);
    planeRef.current.scale.set(1,height,1.5);
    planeRef.current.rotation.reorder('XYZ');
    planeRef.current.rotation.x = 0;
    planeRef.current.rotation.y = theta;
    planeRef.current.rotation.z = angleR ;

    if (omega >= 0) {
      handRef.current.rotation.reorder('XYZ');
      handRef.current.rotation.x = 0;
      handRef.current.rotation.y = 0;
      handRef.current.rotation.z = angleR;
    } else {
      handRef.current.rotation.reorder('ZXY');
      handRef.current.rotation.x = 0;
      handRef.current.rotation.y = Math.PI;
      handRef.current.rotation.z = angleR;
    }

  }


  return (
    <>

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

      <Dot ref={dotRef} labelRef={dotLabelRef} visible={true} position={[startPosition.x,startPosition.y,startPosition.z]} radius={0.1} color={'#0099ff'} hasLabel={false} labelRTheta={[0.5,-90,0]} labelDiv={<div>A</div>}></Dot>

      <Arrow_3D ref={velRef} labelRef={velLabelRef} visible={false} opacity={0.9} origin={[0,0,0]} length={1.5} color={'#00b33c'} hasLabel={true} labelRTheta={[0.5,90]} labelDiv={<div>p</div>}> </Arrow_3D>
      <Arrow_3D ref={radiusRef} labelRef={radiusLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} length={1} color={'#d966ff'} hasLabel={true} labelRTheta={[0.5,270]} labelDiv={<div>r</div>}> </Arrow_3D>

      <Arrow_3D ref={angMomRef} labelRef={angMomLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} length={2} color={'#ff9900'} hasLabel={true} labelRTheta={[0.6,90]} labelDiv={<div>L</div>}> </Arrow_3D>

      <RightHand ref={handRef} visible={true} position={[0,-4,0]} handRotation={0} scale={0.08}></RightHand>

      <directionalLight ref={dirnLightRef} position={[-6, 3.5, 1.5]} intensity={10} />

      <Ball ref={ballRef} labelRef={ballLabelRef} visible={true} position={[startPosition.x,startPosition.y,startPosition.z]} radius={0.2} color={"red"} opacity={1} hasLabel={false} labelRTheta={[0.6,90,0]} labelDiv={<div>A</div>} labelStyle={{background: '#b3d1ff'}}></Ball>

      <Circle ref={circleRef} visible={true} position={[startPosition.x,startPosition.y,startPosition.z-0.01]} color={'#ffff00'} opacity={0.2} radius={v_radius} ></Circle>

      <Line ref={lineRef} visible={true} points={[new THREE.Vector3(0,0,0), new THREE.Vector3(0,3,0)]} color={'#80ccff'} lineWidth={1}  dashed={true} dashSize={0.05} gapSize={0.02}/>

      <Box ref={planeRef} visible={false} position={[startPosition.x,startPosition.y,startPosition.z]} size={[0.05,1,1]} color={"#85e085"} hasLabel={false} opacity={0.8}></Box>

    </>

  );
};

export default Lesson;