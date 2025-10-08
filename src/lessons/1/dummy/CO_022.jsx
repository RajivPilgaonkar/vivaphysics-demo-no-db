import React, {useState, useEffect, useRef, Suspense} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame, useThree  } from '@react-three/fiber'
import {useControls,button,levaStore,folder } from 'leva';
import {MathJaxContext, MathJax} from 'better-react-mathjax'
import {setRefVisibility, scaleArrow2D, arrowVectorDisplay, tensionVectorRotate, setPulleyStringLength, positionBlockOnIncline, getBlockPointsOnIncline, getBlockPoints, forceVectorRotate, setSpringLength, dotDisplay, angleBetweenPoints2D, angleDisplay, updateAngle} from '../../common/Utilities';
import Caption from '../../common/Caption';
import LineDashed from '../../common/LineDashed';
import Arrow_2D from '../../common/Arrow_2D';
import Circle from '../../common/Circle';
import Dot from '../../common/Dot';
import AxisLabelled from '../../common/AxisLabelled';
import Angle_2 from '../../common/Angle_2';

/*=== set for positioning ===*/

/*==================================================================*/
const computeFinalVelocities = (mA,mB,uA,height,e) => {

  const theta = Math.asin(height/(v_radius[0]+v_radius[1]));

  const vBx = mA*uA*Math.cos(theta)*(1+e)/(mA+mB);  

  const vAx = vBx - e*uA*Math.cos(theta);
  const vAy = uA*Math.sin(theta);

  v_va[0] = vAx; 
  v_va[1] = vAy; 

  v_vb[0] = vBx; 
  v_vb[1] = 0; 

  v_theta = theta*180/Math.PI;

  v_alpha = Math.atan2(v_va[1],v_va[0])*180/Math.PI - v_theta;
  v_beta = v_theta;

  v_p2.x = startPosition.x + (v_radius[0]+v_radius[1])*Math.cos(Math.PI-theta);
  v_p2.y = startPosition.y + (v_radius[0]+v_radius[1])*Math.sin(Math.PI-theta);  

  v_timeToMeet = (v_p2.x - (startPosition.x - v_initialSep - v_radius[0] - v_radius[1]))/v_u[0];

}
/*==================================================================*/


/*=== constants ===*/
let startPosition = new THREE.Vector3(0, -0.5, 0);

/*=== variables ===*/
let v_captionVisible = false;
let v_labelVisible = false;
let v_velocityVisible = false;
let v_thetaVisible = false;
let v_alphaVisible = false;
let v_velAfterVisible = false;
let v_heightVisible = false;
let v_time = 0;
let v_initialSep = 4;
let v_radius = [1,1];
let v_mass = [1,1];
let v_height = 0;
let v_e = 1;
let v_theta = 0;
let v_alpha = 0;
let v_beta = 0;
let v_u = [1,0];
let v_va = [0,0];
let v_vb = [0,0];
let v_lossKE = 0;
let v_timeToMeet = 0;
let v_p2 = new THREE.Vector3(startPosition.x,startPosition.y,startPosition.z);

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            cos\\theta &= \\frac{h}{r_A+r_B} \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [5,3,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            m_Au_{A,x} + m_Bu_{B,x} &= m_Av_{A,x} + m_Bv_{B,x} \\\\
            m_Au_Acos\\theta + 0 &= m_Av_{A,x} + m_Bv_{B,x} ...(1)\\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [3,3,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            m_Au_{A,y} + m_Bu_{B,y} &= m_Av_{A,y} + m_Bv_{B,y} \\\\
            m_Au_Asin\\theta + 0 &= m_Av_{A,y} + 0 \\\\
            v_{A,y} &= u_Asin\\theta ...(2)\\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [3.5,2.5,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            e &= \\frac{v_{B,x} - v_{A,x}}{u_{A,x} - u_{B,x}}  \\\\
            e &= \\frac{v_{B,x} - v_{A,x}}{u_Acos\\theta - 0} \\\\
            v_{A,x} &= v_{B,x} - eu_Acos\\theta ...(3)\\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [4.5,2.5,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            v_{B,x} &= \\frac{m_Au_Acos\\theta \\, (1+e)}{m_A+m_B}  \\\\[7pt]
            v_{A,x} &= \\frac{m_Au_Acos\\theta \\, (1+e)}{m_A+m_B} - eu_Acos\\theta  \\\\
            v_{A,y} &= u_Asin\\theta \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [4.5,2,0.03]
  },

]

function Lesson (props) {

  const [captionVisible, setCaptionVisible] = useState(false);  
  const [captionIdx, setCaptionIdx] = useState(1);  
  const [stringVisible, setStringVisible] = useState(false);  
  const [labelVisible, setLabelVisible] = useState(false);

  const captionRef = useRef();
  const ball1Ref = useRef();
  const ball1LabelRef = useRef();
  const ball2Ref = useRef();
  const ball2LabelRef = useRef();
  const lineDashed1Ref = useRef();
  const vaRef = useRef();
  const vaLabelRef = useRef();
  const vbRef = useRef();
  const vbLabelRef = useRef();
  const vfaRef = useRef();
  const vfaLabelRef = useRef();
  const vfbRef = useRef();
  const vfbLabelRef = useRef();
  const dotARef = useRef();
  const dotALabelRef = useRef();
  const dotBRef = useRef();
  const dotBLabelRef = useRef();
  const dotCRef = useRef();
  const dotCLabelRef = useRef();
  const xAxisRef = useRef();
  const yAxisRef = useRef();
  const thetaRef = useRef();
  const thetaLabelRef = useRef();
  const alphaRef = useRef();
  const alphaLabelRef = useRef();
  const betaRef = useRef();
  const betaLabelRef = useRef();
  const vxRef = useRef();
  const vxLabelRef = useRef();
  const vyRef = useRef();
  const vyLabelRef = useRef();
  const vRef = useRef();
  const vLabelRef = useRef();
  const vhRef = useRef();
  const vhLabelRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));
  
  useControls({
    "params": folder({  
      "1-time": {value: v_time, min: 0, max: 8, step: 0.01, onChange: (value) => onTimeChange(value), label: "time"},
      "2-height": {value: v_height, min: 0, max: 1.2, step: 0.01, onChange: (value) => onHeightChange(value), label: "height"},
      "3-mass": {value: v_mass[0], min: 0.5, max: 1.5, step: 0.5, onChange: (value) => onMassChange(value), label: "mass"},
      "4-e": {value: v_e, min: 0, max: 1, step: 0.01, onChange: (value) => onEChange(value), label: "e"},
      "5-caption index": {
        value: 1, options: [1,2,3,4,5], onChange: (value) => onCaptionsIdxChange(value), render: () => props.mode === 1, label: "caption index"},    
    }),
    "show/hide": folder({  
      "1-caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1, label: "caption"},
      "2-label": {value: v_labelVisible, onChange: (value) => onLabelVisibleChange(value), label: "label"},
      "3-vel": {value: v_velocityVisible, onChange: (value) => onVelocityVisibleChange(value), label: "vel"},
      "4-theta": {value: v_thetaVisible, onChange: (value) => onThetaVisibleChange(value), label: "theta"},
      "5-alpha": {value: v_alphaVisible, onChange: (value) => onAlphaVisibleChange(value), label: "alpha"},
      "6-vel after": {value: v_velAfterVisible, onChange: (value) => onVelAfterVisibleChange(value), label: "vel after"},
      "7-height": {value: v_heightVisible, onChange: (value) => onHeightVisibleChange(value), label: "height"},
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

    const ballAnimate = (ball1Ref.currentTime<=8) ? true : false;
    if (!ballAnimate) {ball1Ref.animate = false}
    if (ballAnimate) {ball1Ref.currentTime += delta} 
    if (ball1Ref.current && ballAnimate && ball1Ref.animate) {
      /*=== set positions of vel vector, angles ===*/
      v_time = Math.min(ball1Ref.currentTime,8);
      setPositionsOfRelated();
    }

  },[]);  

  /*==================================================================*/
  const initializeParams = () => {
    v_captionVisible = false;
    v_labelVisible = false;
    v_velocityVisible = false;
    v_thetaVisible = false;
    v_alphaVisible = false;
    v_velAfterVisible = false;
    v_heightVisible = false;
    v_time = 0;
    v_initialSep = 4;
    v_radius = [1,1];
    v_mass = [1,1];
    v_height = 0;
    v_e = 1;
    v_theta = 0;
    v_alpha = 0;
    v_beta = 0;
    v_u = [1,0];
    v_va = [0,0];
    v_vb = [0,0];
    v_lossKE = 0;
    v_p2 = new THREE.Vector3(startPosition.x,startPosition.y,startPosition.z);
    v_timeToMeet = 0;
    computeFinalVelocities(v_mass[0],v_mass[1],v_u[0],v_height,v_e);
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
  const onHeightChange = (value) => {
    v_height = value;    

    computeFinalVelocities(v_mass[0],v_mass[1],v_u[0],v_height,v_e);

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onMassChange = (value) => {
    v_mass[0] = value;    

    v_radius[0] = value;    

    ball1Ref.current.scale.x = value;
    ball1Ref.current.scale.y = value;

    computeFinalVelocities(v_mass[0],v_mass[1],v_u[0],v_height,v_e);

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onEChange = (value) => {
    v_e = value;    

    computeFinalVelocities(v_mass[0],v_mass[1],v_u[0],v_height,v_e);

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
  const onLabelVisibleChange = (value) => {
    v_labelVisible = value;
    setLabelVisible(value);
  }

  /*==================================================================*/
  const onVelocityVisibleChange = (value) => {
    v_velocityVisible = value;
    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onThetaVisibleChange = (value) => {
    v_thetaVisible = value;
    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onAlphaVisibleChange = (value) => {
    v_alphaVisible = value;
    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onVelAfterVisibleChange = (value) => {
    v_velAfterVisible = value;
    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onHeightVisibleChange = (value) => {
    v_heightVisible = value;
    setPositionsOfRelated();
  }

  /*==================================================================*/
  const moveBall = () => {        
    ball1Ref.animate = true;
    ball1Ref.currentTime = 0;    

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const setPositionsOfRelated = () => {

    if (v_time <= v_timeToMeet) {
      ball1Ref.current.position.x = startPosition.x - v_initialSep - v_radius[0] - v_radius[1] + v_time*v_u[0];
      ball1Ref.current.position.y = startPosition.y + v_height;
    } else {
      const va = Math.sqrt(v_va[0]*v_va[0] + v_va[1]*v_va[1]);
      ball1Ref.current.position.x = v_p2.x + va*(v_time-v_timeToMeet)*Math.cos(v_alpha*3.142/180);
      ball1Ref.current.position.y = v_p2.y + va*(v_time-v_timeToMeet)*Math.sin(v_alpha*3.142/180);
    }

    if (v_time <= v_timeToMeet) {
      ball2Ref.current.position.x = startPosition.x;
      ball2Ref.current.position.y = startPosition.y;
    } else {
      const vb = Math.sqrt(v_vb[0]*v_vb[0] + v_vb[1]*v_vb[1]);
      ball2Ref.current.position.x = startPosition.x + vb*(v_time-v_timeToMeet)*Math.cos(-v_beta*3.142/180);
      ball2Ref.current.position.y = startPosition.y + vb*(v_time-v_timeToMeet)*Math.sin(-v_beta*3.142/180);
    }

    dotARef.current.position.x = ball1Ref.current.position.x;
    dotARef.current.position.y = ball1Ref.current.position.y;

    dotBRef.current.position.x = ball2Ref.current.position.x;
    dotBRef.current.position.y = ball2Ref.current.position.y;

    dotCRef.current.position.x = ball2Ref.current.position.x + v_radius[1]*Math.cos((180-v_theta)*Math.PI/180);
    dotCRef.current.position.y = ball2Ref.current.position.y + v_radius[1]*Math.sin((180-v_theta)*Math.PI/180);

    vaRef.current.position.x = ball1Ref.current.position.x;
    vaRef.current.position.y = ball1Ref.current.position.y + v_radius[0] + 0.3;
    arrowVectorDisplay(vaRef,vaLabelRef,(v_time <= v_timeToMeet) && v_velocityVisible);    

    vbRef.current.position.x = ball2Ref.current.position.x;
    vbRef.current.position.y = ball2Ref.current.position.y - v_radius[1] - 0.8;

    vfaRef.current.position.x = ball1Ref.current.position.x + (v_radius[0]+0.3)*Math.cos((90+v_theta)*Math.PI/180);
    vfaRef.current.position.y = ball1Ref.current.position.y + (v_radius[0]+0.3)*Math.sin((90+v_theta)*Math.PI/180);
    vfaRef.current.rotation.z = v_alpha*Math.PI/180;
    arrowVectorDisplay(vfaRef,vfaLabelRef,(v_time >= v_timeToMeet) && v_velocityVisible );    

    vfbRef.current.position.x = ball2Ref.current.position.x + (v_radius[1]+0.3)*Math.cos((270-v_theta)*Math.PI/180);
    vfbRef.current.position.y = ball2Ref.current.position.y + (v_radius[1]+0.3)*Math.sin((270-v_theta)*Math.PI/180);
    vfbRef.current.rotation.z = -v_beta*Math.PI/180;
    arrowVectorDisplay(vfbRef,vfbLabelRef,(v_time >= v_timeToMeet) && v_velocityVisible );    

    xAxisRef.current.position.x = startPosition.x + v_radius[1]*Math.cos((180-v_theta)*Math.PI/180);
    xAxisRef.current.position.y = startPosition.y + v_radius[1]*Math.sin((180-v_theta)*Math.PI/180);

    yAxisRef.current.position.x = startPosition.x + v_radius[1]*Math.cos((180-v_theta)*Math.PI/180);
    yAxisRef.current.position.y = startPosition.y + v_radius[1]*Math.sin((180-v_theta)*Math.PI/180);

    const theta = Math.asin(v_height/(v_radius[0]+v_radius[1]));
    xAxisRef.current.rotation.z = -theta;
    yAxisRef.current.rotation.z = (-theta+Math.PI/2);

    const d = ball1Ref.current.position.distanceTo(ball2Ref.current.position);
    const tf = (d <= v_radius[0]+v_radius[1]+0.2);
    dotDisplay(dotCRef, dotCLabelRef, tf);

    xAxisRef.current.visible = (v_time >= v_timeToMeet-0.1);
    yAxisRef.current.visible = (v_time >= v_timeToMeet-0.1);

    angleDisplay(thetaRef, thetaLabelRef, v_thetaVisible && v_theta >= 3);
    updateAngle({ref: thetaRef, fromAngle: 180-v_theta, toAngle: 180, radius: 0.5});

    alphaRef.current.position.x = startPosition.x + v_radius[1]*Math.cos((180-v_theta)*Math.PI/180);
    alphaRef.current.position.y = startPosition.y + v_radius[1]*Math.sin((180-v_theta)*Math.PI/180);
    angleDisplay(alphaRef, alphaLabelRef, v_alphaVisible && v_alpha >= 3);
    updateAngle({ref: alphaRef, fromAngle: 0, toAngle: v_alpha, radius: 0.6});

    betaRef.current.position.x = startPosition.x + v_radius[1]*Math.cos((180-v_theta)*Math.PI/180);
    betaRef.current.position.y = startPosition.y + v_radius[1]*Math.sin((180-v_theta)*Math.PI/180);
    angleDisplay(betaRef, betaLabelRef, v_alphaVisible && v_beta >= 3);
    updateAngle({ref: betaRef, fromAngle: 360-v_beta, toAngle: 360, radius: 0.5});

    const v_a = Math.sqrt(v_va[0]**2 + v_va[1]**2);
    let v_aScale = (2/v_u[0])*v_a;
    scaleArrow2D({ref: vRef, scale: (v_time <= v_timeToMeet) ? 2 : v_aScale});
    arrowVectorDisplay(vRef,vLabelRef,v_velAfterVisible);    
    vRef.current.rotation.z = (v_time <= v_timeToMeet) ? 0 : v_alpha*Math.PI/180;
    if (vLabelRef.current) {
      vLabelRef.current.innerHTML = 
        `
          <div style="margin-bottom: 5px; font-size: 18px; padding-left: 5px; padding-right: 5px;">${((v_time <= v_timeToMeet) ? `u<sub>A</sub>` : `v<sub>A</sub>`)}</div>          
        `;
      vLabelRef.current.style.background = (v_time <= v_timeToMeet) ? '#b3d9ff' : '#d580ff';
    }

    v_aScale = (2/v_u[0])*v_va[0];
    scaleArrow2D({ref: vxRef, scale: (v_time <= v_timeToMeet) ? 2*Math.cos(v_theta*Math.PI/180) : Math.abs(v_aScale)});
    arrowVectorDisplay(vxRef,vxLabelRef,v_velAfterVisible);    
    vxRef.current.rotation.z = (v_time <= v_timeToMeet || v_aScale >= 0) ? -v_theta*Math.PI/180 : (-v_theta+180)*Math.PI/180;
    if (vxLabelRef.current) {
      vxLabelRef.current.innerHTML = 
        `
          <div style="margin-bottom: 5px; font-size: 18px;  padding-left: 5px; padding-right: 5px;">${((v_time <= v_timeToMeet) ? `u<sub>Ax</sub>` : `v<sub>Ax</sub>`)}</div>
        `;
      vxLabelRef.current.style.background = (v_time <= v_timeToMeet) ? '#b3d9ff' : '#d580ff';
    }

    v_aScale = (2/v_u[0])*v_va[1];
    scaleArrow2D({ref: vyRef, scale: (v_time <= v_timeToMeet) ? 2*Math.sin(v_theta*Math.PI/180) : v_aScale});
    arrowVectorDisplay(vyRef,vyLabelRef,v_velAfterVisible);    
    vyRef.current.rotation.z = (90-v_theta)*Math.PI/180;
    if (vyLabelRef.current) {
      vyLabelRef.current.innerHTML = 
        `
          <div style="margin-bottom: 5px; font-size: 18px;  padding-left: 5px; padding-right: 5px;">${((v_time <= v_timeToMeet) ? `u<sub>Ay</sub>` : `v<sub>Ay</sub>`)}</div>
        `;
      vyLabelRef.current.style.background = (v_time <= v_timeToMeet) ? '#b3d9ff' : '#d580ff';
    }

    scaleArrow2D({ref: vhRef, scale: v_height});
    arrowVectorDisplay(vhRef,vhLabelRef,v_heightVisible);    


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

      <LineDashed ref={lineDashed1Ref} visible={true} opacity={0.7} origin={[startPosition.x-8,startPosition.y,startPosition.z]} scale={16} angle={0} lineWidth={0.1} color={'lightblue'} hasLabel={false} labelRTheta={[0.7,10,0]} labelDiv={<div>A</div>}> </LineDashed>

      <Arrow_2D ref={vaRef} labelRef={vaLabelRef} visible={false} opacity={0.9} origin={[startPosition.x+4,startPosition.y+6,startPosition.z+0.06]} length={0.5} scale={1} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.5,90]} labelDiv={<div>u<sub>A</sub></div>}> </Arrow_2D>
      <Arrow_2D ref={vbRef} labelRef={vbLabelRef} visible={false} opacity={0.9} origin={[startPosition.x+4,startPosition.y+6,startPosition.z+0.06]} length={0.5} scale={1} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.5,90]} labelDiv={<div>u<sub>B</sub></div>}> </Arrow_2D>

      <Arrow_2D ref={vfaRef} labelRef={vfaLabelRef} visible={false} opacity={0.9} origin={[startPosition.x+4,startPosition.y+6,startPosition.z+0.06]} length={0.5} scale={1} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.5,90]} labelDiv={<div>v<sub>A</sub></div>} labelStyle={{background: '#d580ff'}}> </Arrow_2D>
      <Arrow_2D ref={vfbRef} labelRef={vfbLabelRef} visible={false} opacity={0.9} origin={[startPosition.x+4,startPosition.y+6,startPosition.z+0.06]} length={0.5} scale={1} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.5,-90]} labelDiv={<div>v<sub>B</sub></div>} labelStyle={{background: '#d580ff'}}> </Arrow_2D>

      <Circle ref={ball1Ref} labelRef={ball1LabelRef} visible={true} position={[startPosition.x,startPosition.y,startPosition.z-0.01]} color={'#00b8e6'} opacity={0.8} radius={v_radius[0]} ></Circle>
      <Circle ref={ball2Ref} labelRef={ball2LabelRef} visible={true} position={[startPosition.x+4,startPosition.y,startPosition.z-0.01]} color={'#2eb82e'} opacity={0.8} radius={v_radius[1]} ></Circle>

      <Dot ref={dotARef} labelRef={dotALabelRef} visible={true} position={[startPosition.x,startPosition.y,startPosition.z+0.05]} radius={0.1} color={'red'} hasLabel={true} labelRTheta={[0.5,-90,0]} labelDiv={<div>A</div>}></Dot>
      <Dot ref={dotBRef} labelRef={dotBLabelRef} visible={true} position={[startPosition.x,startPosition.y,startPosition.z+0.05]} radius={0.1} color={'red'} hasLabel={true} labelRTheta={[0.5,-90,0]} labelDiv={<div>B</div>}></Dot>
      <Dot ref={dotCRef} labelRef={dotCLabelRef} visible={true} position={[startPosition.x,startPosition.y,startPosition.z+0.05]} radius={0.1} color={'#80ff80'} hasLabel={false} labelRTheta={[0.5,-90,0]} labelDiv={<div>B</div>}></Dot>

      <AxisLabelled ref={yAxisRef} visible={true} origin={[startPosition.x,startPosition.y,startPosition.z]} range={[0,4]} factor={1} labelWidth={25} gap={1} rotationZ={90} label_y_pos={0.5} skipTicks={true} label={''} labelBackground={['lightblue','lightblue']} opacity={0.3}> </AxisLabelled>
      <AxisLabelled ref={xAxisRef} visible={true} origin={[startPosition.x,startPosition.y,startPosition.z]} range={[0,5]} factor={1} labelWidth={25} gap={1} skipTicks={true} label={''} labelBackground={['#ccffcc','#ccffcc']} opacity={0.3}> </AxisLabelled>

      <Angle_2 ref={thetaRef} labelRef={thetaLabelRef} visible={false} origin={[startPosition.x,startPosition.y,startPosition.z+0.3]} hasLabel={true} fromTheta={0} toTheta={1} labelDiv={<div style={{fontSize:16}}>&theta;</div>} radiusOffset={0.5} labelStyle={{opacity: 0.7}} color={'red'} radius={0.6} ></Angle_2>
      <Angle_2 ref={alphaRef} labelRef={alphaLabelRef} visible={false} origin={[startPosition.x,startPosition.y,startPosition.z+0.3]} hasLabel={true} fromTheta={0} toTheta={1} labelDiv={<div style={{fontSize:16}}>&alpha;</div>} radiusOffset={0.5} labelStyle={{opacity: 0.7}} color={'#80bfff'} radius={0.6} ></Angle_2>
      <Angle_2 ref={betaRef} labelRef={betaLabelRef} visible={false} origin={[startPosition.x,startPosition.y,startPosition.z+0.3]} hasLabel={true} fromTheta={0} toTheta={1} labelDiv={<div style={{fontSize:16}}>&beta;</div>} radiusOffset={0.5} labelStyle={{opacity: 0.7}} color={'red'} radius={0.6} ></Angle_2>

      <Arrow_2D ref={vxRef} labelRef={vxLabelRef} visible={false} opacity={0.9} origin={[startPosition.x-6,startPosition.y-2,startPosition.z+0.06]} length={1} scale={1} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,-90]} labelDiv={<div>ucos&theta;</div>}> </Arrow_2D>
      <Arrow_2D ref={vyRef} labelRef={vyLabelRef} visible={false} opacity={0.9} origin={[startPosition.x-6,startPosition.y-2,startPosition.z+0.06]} length={1} scale={1} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,90]} labelDiv={<div>usin&theta;</div>}> </Arrow_2D>
      <Arrow_2D ref={vRef} labelRef={vLabelRef} visible={false} opacity={0.3} origin={[startPosition.x-6,startPosition.y-2,startPosition.z+0.06]} length={1} scale={1} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.5,0]} labelDiv={<div>u</div>}> </Arrow_2D>

      <Arrow_2D ref={vhRef} labelRef={vhLabelRef} visible={false} opacity={0.9} origin={[startPosition.x-8,startPosition.y,startPosition.z+0.06]} length={1} scale={1} theta={90} color={'#ff6600'} hasLabel={true} labelRTheta={[0.5,0]} labelDiv={<div>h</div>}> </Arrow_2D>

    </>

  );
};

export default Lesson;