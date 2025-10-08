import React, {useState, useEffect, useRef, Suspense} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame, useThree  } from '@react-three/fiber'
import {useControls,button,levaStore,folder } from 'leva';
import {MathJaxContext, MathJax} from 'better-react-mathjax'
import {setRefVisibility, scaleArrow2D, arrowVectorDisplay, tensionVectorRotate, setPulleyStringLength, positionBlockOnIncline, getBlockPointsOnIncline, getBlockPoints, forceVectorRotate, updateAngle, angleDisplay, getRotatedOffset} from '../../common/Utilities';
import Caption from '../../common/Caption';
import Ball from '../../common/Ball';
import Arrow_2D from '../../common/Arrow_2D';
import LineDashed from '../../common/LineDashed';
import Angle_2 from '../../common/Angle_2';
import BoxFloor from '../../common/BoxFloor';
import {Html } from '@react-three/drei';
import AxisLabelled from '../../common/AxisLabelled';

/*=== set for positioning ===*/

/*=== constants ===*/
let startPosition = new THREE.Vector3(-2, -1, 0);

/*=== variables ===*/
let v_captionVisible = false;
let v_velocityVisible = false;
let v_finalVelocityVisible = false;
let v_labelVisible = false;
let v_angleVisible = false;
let v_angleInclineVisible = false;
let v_axisVisible = false;
let v_angleIncline = 0;
let v_time = 0;
let v_radius = 0.3;
let v_height = 4;
let v_e = 1;
let v_alpha = 0;
let v_u = [2,2];
let v_v = [2,v_e];
let v_totalTimeTaken = 2*v_height/v_u[1];

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            u_x &= usin\\alpha \\\\
            u_y &= ucos\\alpha \\\\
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
            v_x &= usin\\alpha \\\\
            v_y &= eucos\\alpha \\\\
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
            v &= \\sqrt{v_x^2 + v_y^2} \\\\
            v &= u\\sqrt{sin^2{\\alpha} + e^2cos^2{\\alpha}} \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [5,2,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
              v^2 &= u^2 + 2as \\\\
              0 &= {(e\\sqrt{2gh})}^2 - 2gh_1 \\\\
              h_1 &= e^2h \\\\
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
              v_{1(2)} &= e v_{1} \\\\
                       &= e (e u_1) = e^2 u_1 \\\\[7pt]
              h_2 &= e^2 h_1 \\\\
                  &= e^2 (e^2h) = e^4h \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [5,2.2,0.03]
  },

]

function Lesson (props) {

  const [captionVisible, setCaptionVisible] = useState(false);  
  const [captionIdx, setCaptionIdx] = useState(1);  
  const [stringVisible, setStringVisible] = useState(false);  
  const [labelVisible, setLabelVisible] = useState(false);

  const captionRef = useRef();
  const ballRef = useRef();
  const ballLabelRef = useRef();
  const lineDashed1Ref = useRef();
  const lineDashed2Ref = useRef();
  const lineDashed3Ref = useRef();
  const lineDashed4Ref = useRef();
  const boxFloorRef = useRef();
  const labelCol1Ref = useRef();
  const uRef = useRef();
  const uLabelRef = useRef();
  const uxRef = useRef();
  const uxLabelRef = useRef();
  const uyRef = useRef();
  const uyLabelRef = useRef();
  const vRef = useRef();
  const vLabelRef = useRef();
  const vxRef = useRef();
  const vxLabelRef = useRef();
  const vyRef = useRef();
  const vyLabelRef = useRef();
  const alphaRef = useRef();
  const alphaLabelRef = useRef();
  const thetaRef = useRef();
  const thetaLabelRef = useRef();
  const theta2Ref = useRef();
  const theta2LabelRef = useRef();
  const xAxisRef = useRef();
  const yAxisRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  useControls({
    "params": folder({  
      "1-time": {value: v_time, min: 0, max: v_totalTimeTaken, step: 0.01, onChange: (value) => onTimeChange(value), label: "time"},
      "2-e": {value: v_e, min: 0, max: 1, step: 0.01, onChange: (value) => onEChange(value), label: "e"},
      "3-alpha": {value: v_alpha, min: 0, max: 30, step: 0.01, onChange: (value) => onAlphaChange(value), label: "alpha"},
      "4-incline": {value: v_angleIncline, min: 0, max: 60, step: 0.01, onChange: (value) => onAngleInclineChange(value), label: "incline"},
      "5-caption index": {
        value: 1, options: [1,2,3,4,5], onChange: (value) => onCaptionsIdxChange(value), render: () => props.mode === 1, label: "caption index"},    
      }),
    "show/hide": folder({  
      "1-caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1, label: "caption"},
      "2-init vel": {value: v_velocityVisible, onChange: (value) => onVelocityVisibleChange(value), label: "init vel"},
      "3-final vel": {value: v_finalVelocityVisible, onChange: (value) => onFinalVelocityVisibleChange(value), label: "final vel"},
      "4-angle": {value: v_angleVisible, onChange: (value) => onAngleVisibleChange(value), label: "angle"},
      "5-angle incline": {value: v_angleInclineVisible, onChange: (value) => onAngleInclineVisibleChange(value), label: "angle incline"},
      "6-axis": {value: v_axisVisible, onChange: (value) => onAxisVisibleChange(value), label: "axis"},
      "7-label": {value: v_labelVisible, onChange: (value) => onLabelVisibleChange(value), label: "label"},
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

    const ballAnimate = (ballRef.currentTime<=v_totalTimeTaken) ? true : false;
    if (!ballAnimate) {ballRef.animate = false}
    if (ballAnimate) {ballRef.currentTime += delta} 
    if (ballRef.current && ballAnimate && ballRef.animate) {
      /*=== set positions of vel vector, angles ===*/
      v_time = Math.min(ballRef.currentTime,v_totalTimeTaken);
      setPositionsOfRelated();
    }

  },[]);  

  /*==================================================================*/
  const initializeParams = () => {
    v_captionVisible = false;
    v_velocityVisible = false;
    v_finalVelocityVisible = false;
    v_labelVisible = false;
    v_angleVisible = false;
    v_angleInclineVisible = false;
    v_axisVisible = false;
    v_angleIncline = 0;
    v_time = 0;
    v_radius = 0.3;
    v_e = 1;
    v_height = 4;
    v_alpha = 0;
    v_u = [2,2];
    v_v = [2,v_e];
    v_totalTimeTaken = 2*v_height/v_u[1];
  }

  /*==================================================================*/
  const scene1 = () => {

    initializeParams();

    /*=== position ===*/

    setPositionsOfRelated();

    /*=== animation params ===*/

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
  const onTimeChange = (value) => {
    v_time = value;    

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onEChange = (value) => {
    v_e = value;    
    v_v[1] = v_e;
    changeLineOrientations();

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onAlphaChange = (value) => {
    v_alpha = value;   
    changeLineOrientations();

    arrowVectorDisplay(uxRef,uxLabelRef,v_velocityVisible && v_alpha > 1);
    arrowVectorDisplay(uyRef,uyLabelRef,v_velocityVisible);
    arrowVectorDisplay(uRef,uLabelRef,v_velocityVisible);

    arrowVectorDisplay(vxRef,vxLabelRef,v_finalVelocityVisible && v_alpha > 1);
    arrowVectorDisplay(vyRef,vyLabelRef,v_finalVelocityVisible);
    arrowVectorDisplay(vRef,vLabelRef,v_finalVelocityVisible);

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onAngleInclineChange = (value) => {
    v_angleIncline = value;   
    changeLineOrientations();

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const changeLineOrientations = () => {

    const dx = v_height*Math.tan(v_alpha*Math.PI/180);
    const dy = v_height;    

    lineDashed1Ref.current.rotation.z = (90-v_angleIncline)*Math.PI/180;
    
    lineDashed2Ref.current.visible = (v_alpha > 0);
    lineDashed2Ref.current.rotation.z = (90+v_alpha-v_angleIncline)*Math.PI/180;
    lineDashed2Ref.current.scale.x = Math.sqrt(dx**2 + dy**2);

    const dx2 = dx;
    const dy2 = v_e*v_height;    
    const alpha2 = 90-Math.atan2(dy2,dx2)*180/Math.PI;
    lineDashed3Ref.current.visible = (v_alpha > 0);
    lineDashed3Ref.current.rotation.z = (90-alpha2-v_angleIncline)*Math.PI/180;
    lineDashed3Ref.current.scale.x = Math.sqrt(dx**2 + dy**2);

    if (alphaRef.current && alphaRef.current.geometry.attributes.position) {
      updateAngle({ref: alphaRef, fromAngle: 90-v_angleIncline, toAngle: 90+v_alpha-v_angleIncline, radius: 0.7});
    } 

    if (thetaRef.current && thetaRef.current.geometry.attributes.position) {
      updateAngle({ref: thetaRef, fromAngle: 180-v_angleIncline, toAngle: 180, radius: 0.7});
    } 

    if (theta2Ref.current && theta2Ref.current.geometry.attributes.position) {
      updateAngle({ref: theta2Ref, fromAngle: 90-v_angleIncline, toAngle: 90, radius: 0.7});
    } 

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
  const onLabelVisibleChange = (value) => {
    v_labelVisible = value;
    setLabelVisible(value);
  }  

  /*==================================================================*/
  const onVelocityVisibleChange = (value) => {
    v_velocityVisible = value;

    arrowVectorDisplay(uxRef,uxLabelRef,v_velocityVisible && v_alpha > 1);
    arrowVectorDisplay(uyRef,uyLabelRef,v_velocityVisible);
    arrowVectorDisplay(uRef,uLabelRef,v_velocityVisible);

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onFinalVelocityVisibleChange = (value) => {
    v_finalVelocityVisible = value;

    arrowVectorDisplay(vxRef,vxLabelRef,v_finalVelocityVisible && v_alpha > 1);
    arrowVectorDisplay(vyRef,vyLabelRef,v_finalVelocityVisible);
    arrowVectorDisplay(vRef,vLabelRef,v_finalVelocityVisible);

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onAngleVisibleChange = (value) => {
    v_angleVisible = value;

    angleDisplay(alphaRef, alphaLabelRef, v_angleVisible);

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onAngleInclineVisibleChange = (value) => {
    v_angleInclineVisible = value;

    angleDisplay(thetaRef, thetaLabelRef, v_angleInclineVisible);
    angleDisplay(theta2Ref, theta2LabelRef, v_angleInclineVisible);
    lineDashed4Ref.current.visible = v_angleInclineVisible;

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onAxisVisibleChange = (value) => {
    v_axisVisible = value;

    xAxisRef.current.visible = v_axisVisible;
    yAxisRef.current.visible = v_axisVisible;

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const moveBall = () => {        
    ballRef.animate = true;
    ballRef.currentTime = 0;    

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const printVels = (ux,uy,vy) => {
    if (labelCol1Ref.current) {
      labelCol1Ref.current.innerHTML = 
        ` 
          <div style="margin-bottom: 5px">
            e = ${v_e.toFixed(1)} <br>
            &theta; = ${v_angleIncline.toFixed(1)} <br><br>
            u<sub>x</sub> = ${ux.toFixed(1)}m/s <br>
            u<sub>y</sub> = ${uy.toFixed(1)}m/s <br><br>
            v<sub>x</sub> = ${ux.toFixed(1)}m/s <br>
            v<sub>y</sub> = ${vy.toFixed(1)}m/s <br><br>
          </div>          
        `;
    }

  }

  /*==================================================================*/
  const getDistance = () => {

    let ux = v_height*Math.tan(v_alpha*Math.PI/180)/(v_totalTimeTaken*0.5);
    let uy = v_u[1];
    let vy = v_u[1]*v_e;

    let dx = 0;
    let dy = 0;
    if (v_time <= v_totalTimeTaken*0.5) {
      dx = -v_height*Math.tan(v_alpha*Math.PI/180) + ux*v_time;
      dy = v_height - uy*v_time;
    } else {
      dx = ux*(v_time - v_totalTimeTaken*0.5);
      dy = vy*(v_time - v_totalTimeTaken*0.5);
    }

    printVels(ux,uy,vy);

    const rotatedOffset = getRotatedOffset(new THREE.Vector3(dx,dy,0), startPosition, -v_angleIncline);

    return {dx: rotatedOffset.x, dy: rotatedOffset.y};
    
  }

  /*==================================================================*/
  const setPositionsOfRelated = () => {

    const obj = getDistance();
    const dx = obj.dx;
    const dy = obj.dy;

    const xOffset = -4;
    const yOffset = 0;

    boxFloorRef.current.rotation.z = -v_angleIncline*Math.PI/180;

    ballRef.current.position.x = startPosition.x + dx;
    ballRef.current.position.y = startPosition.y + dy;

    const factor = 2;

    let rotatedOffset = getRotatedOffset(new THREE.Vector3(xOffset - factor*Math.tan(v_alpha*Math.PI/180),yOffset,0), startPosition, -v_angleIncline);
    uxRef.current.position.x = startPosition.x + rotatedOffset.x;
    uxRef.current.position.y = startPosition.y + rotatedOffset.y;    
    scaleArrow2D({ref: uxRef, scale: factor*Math.tan(v_alpha*Math.PI/180)});
    uxRef.current.rotation.z = -v_angleIncline*Math.PI/180;
    
    rotatedOffset = getRotatedOffset(new THREE.Vector3(xOffset,yOffset,0), startPosition, -v_angleIncline);
    uyRef.current.position.x = startPosition.x + rotatedOffset.x;
    uyRef.current.position.y = startPosition.y + rotatedOffset.y;    
    scaleArrow2D({ref: uyRef, scale: factor});
    uyRef.current.rotation.z = (-v_angleIncline-90)*Math.PI/180;

    rotatedOffset = getRotatedOffset(new THREE.Vector3(xOffset - factor*Math.tan(v_alpha*Math.PI/180),yOffset,0), startPosition, -v_angleIncline);
    uRef.current.position.x = startPosition.x + rotatedOffset.x;
    uRef.current.position.y = startPosition.y + rotatedOffset.y;    
    scaleArrow2D({ref: uRef, scale: Math.sqrt(factor**2 + (factor*Math.tan(v_alpha*Math.PI/180))**2)});
    uRef.current.rotation.z = Math.atan2(-factor,factor*Math.tan((v_alpha)*Math.PI/180)) - v_angleIncline*Math.PI/180;    

    rotatedOffset = getRotatedOffset(new THREE.Vector3(xOffset - factor*Math.tan(v_alpha*Math.PI/180),yOffset+1,0), startPosition, -v_angleIncline);
    vxRef.current.position.x = startPosition.x + rotatedOffset.x;
    vxRef.current.position.y = startPosition.y + rotatedOffset.y;    
    scaleArrow2D({ref: vxRef, scale: factor*Math.tan(v_alpha*Math.PI/180)});
    vxRef.current.rotation.z = -v_angleIncline*Math.PI/180;
    
    const factor2 = factor*v_e;
    rotatedOffset = getRotatedOffset(new THREE.Vector3(xOffset,yOffset+1,0), startPosition, -v_angleIncline);
    vyRef.current.position.x = startPosition.x + rotatedOffset.x;
    vyRef.current.position.y = startPosition.y + rotatedOffset.y;    
    scaleArrow2D({ref: vyRef, scale: factor2});
    vyRef.current.rotation.z = (-v_angleIncline+90)*Math.PI/180;

    rotatedOffset = getRotatedOffset(new THREE.Vector3(xOffset - factor*Math.tan(v_alpha*Math.PI/180),yOffset+1,0), startPosition, -v_angleIncline);
    vRef.current.position.x = startPosition.x + rotatedOffset.x;
    vRef.current.position.y = startPosition.y + rotatedOffset.y;    
    scaleArrow2D({ref: vRef, scale: Math.sqrt(factor2**2 + (factor*Math.tan(v_alpha*Math.PI/180))**2)});
    vRef.current.rotation.z = Math.atan2(factor2,factor*Math.tan(v_alpha*Math.PI/180)) - v_angleIncline*Math.PI/180;    

    angleDisplay(alphaRef, alphaLabelRef, v_angleVisible && !v_angleInclineVisible);

    xAxisRef.current.rotation.z = -v_angleIncline*Math.PI/180;
    yAxisRef.current.rotation.z = (-v_angleIncline+90)*Math.PI/180;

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

      <Ball ref={ballRef} labelRef={ballLabelRef} visible={true} position={[startPosition.x,startPosition.y,startPosition.z]} radius={v_radius} color={"red"} hasLabel={false} labelRTheta={[0.6,0,0]} labelDiv={<div>A</div>} labelStyle={{background: '#b3d1ff'}} ></Ball>
 
      <Arrow_2D ref={uRef} labelRef={uLabelRef} visible={false} opacity={0.3} origin={[startPosition.x+4,startPosition.y,startPosition.z+0.06]} length={1} scale={1} theta={0} color={'#ff6600'} hasLabel={false} labelRTheta={[0.5,-90]} labelDiv={<div>u<sub>1</sub></div>}> </Arrow_2D>
      <Arrow_2D ref={uxRef} labelRef={uxLabelRef} visible={false} opacity={0.9} origin={[startPosition.x+4,startPosition.y,startPosition.z+0.06]} length={1} scale={1} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>u<sub>x</sub></div>}> </Arrow_2D>
      <Arrow_2D ref={uyRef} labelRef={uyLabelRef} visible={false} opacity={0.9} origin={[startPosition.x+4,startPosition.y,startPosition.z+0.06]} length={1} scale={1} theta={-90} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>u<sub>y</sub></div>} labelStyle={{background: '#d580ff'}}> </Arrow_2D>

      <Arrow_2D ref={vRef} labelRef={vLabelRef} visible={false} opacity={0.3} origin={[startPosition.x+4,startPosition.y,startPosition.z+0.06]} length={1} scale={1} theta={0} color={'#ff6600'} hasLabel={false} labelRTheta={[0.5,-90]} labelDiv={<div>u<sub>1</sub></div>}> </Arrow_2D>
      <Arrow_2D ref={vxRef} labelRef={vxLabelRef} visible={false} opacity={0.9} origin={[startPosition.x+4,startPosition.y,startPosition.z+0.06]} length={1} scale={1} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>u<sub>x</sub></div>}> </Arrow_2D>
      <Arrow_2D ref={vyRef} labelRef={vyLabelRef} visible={false} opacity={0.9} origin={[startPosition.x+4,startPosition.y,startPosition.z+0.06]} length={1} scale={1} theta={90} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>eu<sub>y</sub></div>} labelStyle={{background: '#d580ff'}}> </Arrow_2D>

      <LineDashed ref={lineDashed1Ref} visible={true} opacity={0.7} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v_height} angle={90} lineWidth={0.1} color={'lightblue'} hasLabel={false} labelRTheta={[0.7,10,0]} labelDiv={<div>A</div>}> </LineDashed>
      <LineDashed ref={lineDashed2Ref} visible={false} opacity={0.4} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={4} angle={0} lineWidth={0.1} color={'lightblue'} hasLabel={false} labelRTheta={[0.7,10,0]} labelDiv={<div>A</div>}> </LineDashed>
      <LineDashed ref={lineDashed3Ref} visible={false} opacity={0.4} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={4} angle={0} lineWidth={0.1} color={'lightblue'} hasLabel={false} labelRTheta={[0.7,10,0]} labelDiv={<div>A</div>}> </LineDashed>
      <LineDashed ref={lineDashed4Ref} visible={false} opacity={0.7} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={v_height} angle={90} lineWidth={0.1} color={'lightblue'} hasLabel={false} labelRTheta={[0.7,10,0]} labelDiv={<div>A</div>}> </LineDashed>

      <BoxFloor ref={boxFloorRef} size={[6,0.5,1]} position={[startPosition.x,startPosition.y-0.25-0.5,startPosition.z]} color={"#d9d9d9"}></BoxFloor>

      <Angle_2 ref={alphaRef} labelRef={alphaLabelRef} visible={false} origin={[startPosition.x,startPosition.y,startPosition.z+0.02]} hasLabel={true} fromTheta={0} toTheta={1} labelDiv={<div style={{fontSize:16}}>&alpha;</div>} radiusOffset={0.7} labelStyle={{opacity: 0.7}} color={'red'} radius={0.6} ></Angle_2>
      <Angle_2 ref={thetaRef} labelRef={thetaLabelRef} visible={false} origin={[startPosition.x,startPosition.y-v_radius-0.5,startPosition.z+1]} hasLabel={true} fromTheta={0} toTheta={1} labelDiv={<div style={{fontSize:16}}>&theta;</div>} radiusOffset={0.7} labelStyle={{opacity: 0.7}} color={'red'} radius={0.6} ></Angle_2>
      <Angle_2 ref={theta2Ref} labelRef={theta2LabelRef} visible={false} origin={[startPosition.x,startPosition.y,startPosition.z+0.02]} hasLabel={true} fromTheta={0} toTheta={1} labelDiv={<div style={{fontSize:16}}>&theta;</div>} radiusOffset={0.7} labelStyle={{opacity: 0.7}} color={'red'} radius={0.6} ></Angle_2>

      <Html
        ref={labelCol1Ref}
        position={[6,-1,0]}
        center={true}
        wrapperClass="label"
        style={{minWidth: 100, fontSize: 20, textAlign: 'center', background: '#b3d9ff', whiteSpace: 'nowrap', padding: 3, display: v_labelVisible ? 'block' : 'none'}}
      >
        <div>{}</div>
      </Html>

      <AxisLabelled ref={yAxisRef} visible={true} origin={[startPosition.x,startPosition.y,startPosition.z]} range={[0,5]} factor={1} labelWidth={25} gap={1} rotationZ={90} label_y_pos={0.5} skipTicks={true} label={''} labelBackground={['lightblue','lightblue']} opacity={0.3}> </AxisLabelled>
      <AxisLabelled ref={xAxisRef} visible={true} origin={[startPosition.x,startPosition.y,startPosition.z]} range={[0,5]} factor={1} labelWidth={25} gap={1} skipTicks={true} label={''} labelBackground={['#ccffcc','#ccffcc']} opacity={0.3}> </AxisLabelled>

    </>

  );
};

export default Lesson;