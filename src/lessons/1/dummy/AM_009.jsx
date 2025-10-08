import React, {useState, useEffect, useRef, Suspense} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame  } from '@react-three/fiber'
import {useControls,button,levaStore,folder } from 'leva';
import {MathJaxContext, MathJax} from 'better-react-mathjax'
import {setRefVisibility, scaleArrow2D, arrowVectorDisplay, tensionVectorRotate, setPulleyStringLength, positionBlockOnIncline, getBlockPointsOnIncline, getBlockPoints, forceVectorRotate, arrow3DVectorDisplay, scaleArrow3D} from '../../common/Utilities';
import Caption from '../../common/Caption';
import Box from '../../common/Box';
import Disc from '../../common/Disc';
import Dot from '../../common/Dot';
import Arrow_3D from '../../common/Arrow_3D';
import MovingArms from '../../common/MovingArms';
import Mask from '../../common/Mask';

/*=== set for positioning ===*/

/*=== constants ===*/
let startPosition = new THREE.Vector3(-2, -3.5, 0);

/*=== variables ===*/
let v_captionVisible = false;
let v_radiusVisible = false;
let v_momentumVisible = false;
let v_angMomVisible = false;
let v_omega = Math.PI/6;
let v_maskVisible = false;
let v_radius = 2;
let v_angle = 60;
let v_theta = 0;

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            KE_i &= \\frac{1}{2} I \\omega^2 \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [5,2.5,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            I \\omega &= 2I \\omega_f \\\\
            \\omega_f &= \\frac{\\omega}{2} \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [5,2.5,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            KE_f &= \\frac{1}{2} (2I) {\\omega_f}^2 \\\\
                 &= \\frac{1}{2} (2I) \\frac{\\omega^2}{2^2} \\\\
                 &= \\frac{KE_i}{2} \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [5,2.5,0.03]
  },

]

function Lesson (props) {

  const [captionVisible, setCaptionVisible] = useState(false);  
  const [captionIdx, setCaptionIdx] = useState(1);  
  const [stringVisible, setStringVisible] = useState(false);  

  const captionRef = useRef();
  const boxRef = useRef();
  const discRef = useRef();
  const dotRef = useRef();
  const dotLabelRef = useRef();
  const radiusRef = useRef();
  const radiusLabelRef = useRef();
  const radius2Ref = useRef();
  const radius2LabelRef = useRef();
  const momentumRef = useRef();
  const momentumLabelRef = useRef();
  const momentum2Ref = useRef();
  const momentum2LabelRef = useRef();
  const angMomRef = useRef();
  const angMomLabelRef = useRef();
  const movingArmsRef = useRef();
  const movingArmsLabelRef = useRef();
  const maskRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));
  
  useControls({
    "params": folder({  
      "1-angle": {value: v_angle, min: 0, max: 60, step: 0.01, onChange: (value) => onAngleChange(value), label: "angle"},
      "2-caption index": {
        value: 1, options: [1,2,3], onChange: (value) => onCaptionsIdxChange(value), render: () => props.mode === 1, label: "caption index"},    
      }),
    "show/hide": folder({  
      "1-caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1, label: "caption"},
      "2-r": {value: v_radiusVisible, onChange: (value) => onRadiusVisibleChange(value), label: "r"},
      "3-momentum": {value: v_momentumVisible, onChange: (value) => onMomentumVisibleChange(value), label: "momentum"},
      "4-L": {value: v_angMomVisible, onChange: (value) => onAngMomVisibleChange(value), label: "L"},
      "5-mask": {value: v_maskVisible, onChange: (value) => onMaskVisibleChange(value), label: "mask"},
    }),
    "animations": folder({  
      "move": button(() => {moveBall()}),    
    })
  });

  // leva -- scenes
  const sceneConfig = (props.mode === 1) ? 
  { 
    //"scene_1": button(() => {scene1()}),
  } :
  {

  };
  const {} = useControls('scenes',sceneConfig)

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

    const discAnimate = (discRef.theta <= discRef.maxTheta) ? true : false;
    if (!discAnimate) {discRef.animate = false}
    if (discAnimate) {discRef.currentTime += delta} 
    if (discRef.current && discAnimate && discRef.animate) {
      /*=== set positions of vel vector, angles ===*/
      const factor = (90-v_angle)/(60*4);

      discRef.theta += v_omega*delta / factor;
      v_theta = discRef.theta;

      setPositionsOfRelated();
    } 

  },[]);  

  /*==================================================================*/
  const initializeParams = () => {
    v_captionVisible = false;
    v_radiusVisible = false;  
    v_momentumVisible = false;
    v_angMomVisible = false;
    v_omega = Math.PI/6;
    v_maskVisible = false;
    v_radius = 2;
    v_angle = 60;
    v_theta = 0;
  }

  /*==================================================================*/
  const scene1 = () => {

    initializeParams();

    /*=== position ===*/

    maskRef.current.scale.y = 4;

    setPositionsOfRelated();

    /*=== animation params ===*/
    //boxRef.blockAnimate = false;

    /*=== position ===*/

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
  const onAngleChange = (value) => {
    v_angle = value;    

    movingArmsRef.current.children[5].rotation.z = (90-v_angle)*Math.PI/180;
    movingArmsRef.current.children[6].rotation.z = (90+v_angle)*Math.PI/180;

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
  const onMaskVisibleChange = (value) => {
    v_maskVisible = value;

    maskRef.current.visible = value;

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const onRadiusVisibleChange = (value) => {
    v_radiusVisible = value;

    arrow3DVectorDisplay(radiusRef, radiusLabelRef, v_radiusVisible);
    arrow3DVectorDisplay(radius2Ref, radius2LabelRef, v_radiusVisible);

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const onMomentumVisibleChange = (value) => {
    v_momentumVisible = value;

    arrow3DVectorDisplay(momentumRef, momentumLabelRef, v_momentumVisible);
    arrow3DVectorDisplay(momentum2Ref, momentum2LabelRef, v_momentumVisible);

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const onAngMomVisibleChange = (value) => {
    v_angMomVisible = value;

    arrow3DVectorDisplay(angMomRef, angMomLabelRef, v_angMomVisible);

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const moveBall = () => {        
    discRef.animate = true;
    discRef.currentTime = 0;    
    discRef.numLoops = 0;
    discRef.maxTheta = 3*(2*Math.PI);
    discRef.theta = 0;

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const setPositionsOfRelated = () => {

    const theta = v_theta;

    discRef.current.rotation.z = theta;
    movingArmsRef.current.rotation.y = theta;
    maskRef.current.position.x = startPosition.x + 0.5*Math.cos(theta+3*Math.PI/2);
    maskRef.current.position.z = startPosition.z - 0.5*Math.sin(theta+3*Math.PI/2);
    maskRef.current.rotation.y = theta;

    const p1 = new THREE.Vector3(startPosition.x,startPosition.y+5.3,startPosition.z);
    const p2 = new THREE.Vector3(startPosition.x+0.9+2*Math.cos(v_angle*Math.PI/180),startPosition.y+5.3,startPosition.z);
    radiusRef.current.position.set(startPosition.x,startPosition.y,startPosition.z+3);
    scaleArrow3D({ref: radiusRef, startPoint: p1, endPoint: p2});
    radiusRef.current.rotation.reorder('ZXY');
    radiusRef.current.rotation.x = -theta;
    radiusRef.current.rotation.z = -Math.PI/2;

    radius2Ref.current.position.set(startPosition.x,startPosition.y,startPosition.z+3);
    scaleArrow3D({ref: radius2Ref, startPoint: p1, endPoint: p2});
    radius2Ref.current.rotation.reorder('ZXY');
    radius2Ref.current.rotation.x = -theta-Math.PI;
    radius2Ref.current.rotation.z = -Math.PI/2;

    const childWorldPosition = new THREE.Vector3();    
    movingArmsRef.current.children[5].children[2].getWorldPosition(childWorldPosition);
    momentumRef.current.position.set (childWorldPosition.x, childWorldPosition.y, childWorldPosition.z);
    momentumRef.current.rotation.reorder('XYZ');
    momentumRef.current.rotation.x = -Math.PI/2;
    momentumRef.current.rotation.z = theta;

    const childWorldPosition2 = new THREE.Vector3();    
    movingArmsRef.current.children[6].children[2].getWorldPosition(childWorldPosition2);
    momentum2Ref.current.position.set (childWorldPosition2.x, childWorldPosition2.y, childWorldPosition2.z);
    momentum2Ref.current.rotation.reorder('XYZ');
    momentum2Ref.current.rotation.x = Math.PI/2;
    momentum2Ref.current.rotation.z = -theta;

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

      <Dot ref={dotRef} labelRef={dotLabelRef} visible={true} position={[startPosition.x,startPosition.y+0.5,startPosition.z]} radius={0.1} color={'red'} hasLabel={false} labelRTheta={[0.5,-90,0]} labelDiv={<div>A</div>}></Dot>

      <Box ref={boxRef} visible={false} position={[startPosition.x,startPosition.y+0.8,startPosition.z+0.52]} size={[8,3.5,0.08]} color={"#85e085"} hasLabel={false} opacity={0.3}></Box>

      <Disc ref={discRef} visible={true} position={[startPosition.x,startPosition.y,startPosition.z]} radius={v_radius} color={'#b8b894'} rotation={[-Math.PI/2,0,0]} thickness={0.5}></Disc>

      <Arrow_3D ref={radiusRef} labelRef={radiusLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y+1,startPosition.z]} length={1} color={'#d966ff'} hasLabel={true} labelRTheta={[0.5,270]} labelDiv={<div>r</div>}> </Arrow_3D>
      <Arrow_3D ref={radius2Ref} labelRef={radius2LabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y+1,startPosition.z]} length={1} color={'#d966ff'} hasLabel={true} labelRTheta={[0.5,270]} labelDiv={<div>r</div>}> </Arrow_3D>

      <Arrow_3D ref={momentumRef} labelRef={momentumLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y+1,startPosition.z]} length={1} color={'#00b33c'} hasLabel={true} labelRTheta={[0.4,90]} labelDiv={<div>p</div>}> </Arrow_3D>
      <Arrow_3D ref={momentum2Ref} labelRef={momentum2LabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y+1,startPosition.z]} length={1} color={'#00b33c'} hasLabel={true} labelRTheta={[0.4,90]} labelDiv={<div>p</div>}> </Arrow_3D>

      <Arrow_3D ref={angMomRef} labelRef={angMomLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y+5.5,startPosition.z]} length={2} color={'#ff9900'} hasLabel={true} labelRTheta={[0.6,90]} labelDiv={<div>L</div>}> </Arrow_3D>

      <MovingArms ref={movingArmsRef} labelRef={movingArmsLabelRef} visible={true} opacity={1} position={[startPosition.x,startPosition.y+0.5,startPosition.z]} > </MovingArms>

      <Mask ref={maskRef} visible={true} position={[startPosition.x,startPosition.y+3.8,startPosition.z+0.5]} scale={4.5}></Mask>

    </>

  );
};

export default Lesson;