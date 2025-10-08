import React, {useState, useEffect, useRef, Suspense} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame, useThree  } from '@react-three/fiber'
import {useControls,button,levaStore } from 'leva';
import {MathJaxContext, MathJax} from 'better-react-mathjax'
import {setRefVisibility, scaleArrow2D, arrowVectorDisplay, tensionVectorRotate, setPulleyStringLength, positionBlockOnIncline, getBlockPointsOnIncline, getBlockPoints, forceVectorRotate, setSpringLength, dotDisplay, angleBetweenPoints2D, angleDisplay, updateAngle, arrowCurvedVectorDisplay, arrow3DVectorDisplay, scaleArrow3D} from '../../common/Utilities';
import Caption from '../../common/Caption';
import Dot from '../../common/Dot';
import Arrow_2D from '../../common/Arrow_2D';
import Arrow_3D from '../../common/Arrow_3D';
import RightHand from '../../common/RightHand';
import AxisLabelled from '../../common/AxisLabelled';
import Ball from '../../common/Ball';
import Circle from '../../common/Circle';
import { Line } from '@react-three/drei';
import Angle_3 from '../../common/Angle_3';

/*=== set for positioning ===*/

/*=== constants ===*/
let startPosition = new THREE.Vector3(-5, -2, 0);

/*=== variables ===*/
let v_captionVisible = false;
let v_angMomVisible = false;
let v_velVisible = false;
let v_handVisible = false;
let v_posRefVisible = false;
let v_vectorDiagVisible = false;
let v_momentArmVisible = false;
let v_length = 8;
let v_pos = 0;
let v_time = 0;
let v_scenarioIndex = 1;
let v_timeTaken = 4;
let v_speed = 0.5;

let len = 0.2*Math.cos(45*Math.PI/180);
let point1 = new THREE.Vector3(-len,len,0);
let point2 = new THREE.Vector3(len,-len,0);
let point3 = new THREE.Vector3(-len,-len,0);
let point4 = new THREE.Vector3(len,len,0);

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            \\vec{p} &= m \\vec{v} \\\\[10pt]
            \\vec{L} &= \\vec{r} \\, \\times \\, \\vec{p} \\\\
            units &= \\frac{kg \\, m^2}{s}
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
            \\vec{\\tau} &= \\vec{r} \\, \\times \\, \\vec{F} \\\\[10pt]
            \\vec{L} &= \\vec{r} \\, \\times \\, \\vec{p} \\\\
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
            \\vec{L} &= \\vec{r} \\, \\times \\, \\vec{p} \\\\
            \\vec{L} &= \\vec{r} \\, \\times \\, m\\vec{v} \\\\[10pt]
            |L| &= mrv \\, sin\\theta \\\\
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
            |L| &= mv (r \\, sin\\theta) \\\\[10pt]
            |L| &= mr (v \\, sin\\theta) \\\\[10pt]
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
  const dotRef = useRef();
  const dotLabelRef = useRef();
  const angMomRef = useRef();
  const angMomLabelRef = useRef();
  const velRef = useRef();
  const velLabelRef = useRef();
  const vel2Ref = useRef();
  const vel2LabelRef = useRef();
  const handRef = useRef();
  const dirnLightRef = useRef();
  const xAxisRef = useRef();
  const yAxisRef = useRef();
  const ballRef = useRef();
  const ballLabelRef = useRef();
  const posRef = useRef();
  const posLabelRef = useRef();
  const pos2Ref = useRef();
  const pos2LabelRef = useRef();
  const centerRef = useRef();
  const crossHair1Ref = useRef();
  const crossHair2Ref = useRef();
  const thetaRef = useRef();
  const thetaLabelRef = useRef();
  const dot2Ref = useRef();
  const momRef = useRef();
  const momLabelRef = useRef();
  const momLineRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));
  
  // leva -- parameters
  const {} = useControls({     
    "1-time": {value: v_time, min: 0, max: v_timeTaken, step: 0.01, onChange: (value) => onTimeChange(value), label: 'time'},
    "2-o pos": {value: v_pos, min: 0, max: 5, step: 0.01, onChange: (value) => onPosChange(value), label: 'o pos'},
    "3-scenario": {
      value: 1, options: [1,2], onChange: (value) => onScenarioIdxChange(value)},      
    "4-caption index": {
      value: 1, options: [1,2,3,4], onChange: (value) => onCaptionsIdxChange(value), render: () => props.mode === 1},    
    })

  // leva -- show/hide
  const {} = useControls('show / hide',{
    "caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1},
    "momentum": {value: v_velVisible, onChange: (value) => onVelVisibleChange(value)},
    "pos ref": {value: v_posRefVisible, onChange: (value) => onPosRefVisibleChange(value)},
    "moment arm": {value: v_momentArmVisible, onChange: (value) => onMomentArmVisibleChange(value)},
    "vector diag": {value: v_vectorDiagVisible, onChange: (value) => onVectorDiagVisibleChange(value)},
    "ang momentum": {value: v_angMomVisible, onChange: (value) => onAngMomVisibleChange(value)},
    "hand": {value: v_handVisible, onChange: (value) => onHandVisibleChange(value)},
  });

  // leva -- scenes
  const sceneConfig = (props.mode === 1) ? 
  { 
    //"scene_1": button(() => {scene1()}),
  } :
  {

  };
  const {} = useControls('scenes',sceneConfig)

  // leva -- animations
  const {} = useControls('animations',{ 
    "move": button(() => {moveBall()}),    
  })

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
    v_velVisible = false;
    v_handVisible = false;
    v_posRefVisible = false;
    v_vectorDiagVisible = false;
    v_momentArmVisible = false;
    v_length = 8;
    v_pos = 0;
    v_time = 0;
    v_scenarioIndex = 1;
    v_timeTaken = 4;
    v_speed = 0.5;
  }

  /*==================================================================*/
  const scene1 = () => {

    initializeParams();

    /*=== position ===*/

    setPositionsOfRelated();    

    /*=== animation params ===*/

    /*=== position ===*/
    pos2Ref.current.position.x = centerRef.current.position.x;
    pos2Ref.current.position.y = centerRef.current.position.y;

    crossHair1Ref.current.position.x = centerRef.current.position.x;
    crossHair1Ref.current.position.y = centerRef.current.position.y;

    vel2Ref.current.position.x = centerRef.current.position.x;
    vel2Ref.current.position.y = centerRef.current.position.y;

    crossHair2Ref.current.position.x = centerRef.current.position.x;
    crossHair2Ref.current.position.y = centerRef.current.position.y;

    thetaRef.current.position.x = centerRef.current.position.x;
    thetaRef.current.position.y = centerRef.current.position.y;

    dot2Ref.current.position.x = centerRef.current.position.x;
    dot2Ref.current.position.y = centerRef.current.position.y;

    //handRef.current.rotation.y = -Math.PI/2;
    //handRef.current.rotation.x = Math.PI/2;
    //handRef.current.rotation.z = Math.PI/2;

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
  const onScenarioIdxChange = (value) => {

    v_scenarioIndex = value;

    if (v_scenarioIndex === 1) { 
      dotRef.current.position.y = startPosition.y;
    } else if (v_scenarioIndex === 2) { 
      dotRef.current.position.y = startPosition.y + 3;
    } 

    setPositionsOfRelated();
    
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
  const onPosRefVisibleChange = (value) => {
    v_posRefVisible = value;    

    arrowVectorDisplay(posRef, posLabelRef, v_posRefVisible);

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onMomentArmVisibleChange = (value) => {
    v_momentArmVisible = value;

    arrowVectorDisplay(momRef,momLabelRef,value);
    momLineRef.current.visible = value;

    setPositionsOfRelated();
  }

  /*==================================================================*/
  const onVectorDiagVisibleChange = (value) => {
    v_vectorDiagVisible = value;

    arrowVectorDisplay(vel2Ref,vel2LabelRef,value);
    arrowVectorDisplay(pos2Ref,pos2LabelRef,value);
    centerRef.current.visible = value;
    crossHair1Ref.current.visible = value;
    crossHair2Ref.current.visible = value;
    angleDisplay(thetaRef, thetaLabelRef, value);

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const onVelVisibleChange = (value) => {
    v_velVisible = value;    

    arrowVectorDisplay(velRef, velLabelRef, v_velVisible);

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

    const ballPos = v_time*v_speed;

    ballRef.current.position.x = startPosition.x + 1 + ballPos;
    dotRef.current.position.x = startPosition.x + v_pos;

    const p1 = new THREE.Vector3(dotRef.current.position.x,dotRef.current.position.y,dotRef.current.position.z);
    const p2 = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    const dist = p1.distanceTo(p2);
    const angle = angleBetweenPoints2D(p1, p2);

    posRef.current.position.x = dotRef.current.position.x;
    posRef.current.position.y = dotRef.current.position.y;
    posRef.current.rotation.z = angle*Math.PI/180;
    scaleArrow2D({ref: posRef, scale: dist-0.2});

    pos2Ref.current.rotation.z = angle*Math.PI/180;

    velRef.current.position.x = ballRef.current.position.x+0.2;
    velRef.current.position.y = ballRef.current.position.y;    

    let fromAngle = 0;
    let toAngle = (angle > 0) ? angle : -angle;
    if (toAngle-fromAngle > 180) {
      fromAngle = toAngle;
      toAngle = 360;
    }
    updateAngle({ref: thetaRef, fromAngle: fromAngle, toAngle: toAngle, radius: 0.5});

    angMomRef.current.position.x = ballRef.current.position.x;
    angMomRef.current.position.y = ballRef.current.position.y;

    if (fromAngle === 0) {
      crossHair1Ref.current.visible = v_vectorDiagVisible;
      crossHair2Ref.current.visible = v_vectorDiagVisible;
      dot2Ref.current.visible = false;
      angMomRef.current.rotation.x = -Math.PI/2;
      handRef.current.rotation.reorder('ZYX');
      handRef.current.rotation.x = 0;
      handRef.current.rotation.y = Math.PI/2;
      handRef.current.rotation.z = Math.PI/2;
    } else {
      crossHair1Ref.current.visible = false;
      crossHair2Ref.current.visible = false;
      dot2Ref.current.visible = v_vectorDiagVisible;
      angMomRef.current.rotation.x = Math.PI/2;
      handRef.current.rotation.reorder('ZYX');
      handRef.current.rotation.x = 0;
      handRef.current.rotation.y = -Math.PI/2;
      handRef.current.rotation.z = Math.PI/2;
    }

    momLineRef.current.position.x = dotRef.current.position.x;
    momLineRef.current.position.y = dotRef.current.position.y + ((v_scenarioIndex === 1) ? - 0.05 : 0.05);
    momLineRef.current.rotation.z = (dotRef.current.position.x <= ballRef.current.position.x) ? 0 : Math.PI;
    momLineRef.current.scale.x = dist*Math.abs(Math.cos(angle*Math.PI/180));

    momRef.current.position.x = ballRef.current.position.x;
    momRef.current.position.y = dotRef.current.position.y;
    momRef.current.rotation.z = (v_scenarioIndex === 1) ? Math.PI/2 : -Math.PI/2;
    scaleArrow2D({ref: momRef, scale: 1.5-0.2});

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

      <Dot ref={dotRef} labelRef={dotLabelRef} visible={true} position={[startPosition.x,startPosition.y,startPosition.z]} radius={0.15} color={'#0099ff'} hasLabel={true} labelRTheta={[0.5,0,0]} labelDiv={<div>O</div>}></Dot>
      <Ball ref={ballRef} labelRef={ballLabelRef} visible={true} position={[startPosition.x+1,startPosition.y+1.5,startPosition.z]} radius={0.2} color={"red"} opacity={1} hasLabel={false} labelRTheta={[0.6,90,0]} labelDiv={<div>A</div>} labelStyle={{background: '#b3d1ff'}}></Ball>
      <Dot ref={dot2Ref} visible={true} position={[startPosition.x+10,startPosition.y-2,startPosition.z]} radius={0.1} color={'red'} hasLabel={false} labelRTheta={[0.5,90,0]} labelDiv={<div>A</div>}></Dot>

      <Arrow_2D ref={posRef} labelRef={posLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z+0.05]} scale={1} theta={0} color={'#cc5200'} hasLabel={true} labelRTheta={[0.4,90]} labelDiv={<div>r</div>}> </Arrow_2D>
      <Arrow_2D ref={velRef} labelRef={velLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={1} theta={0} color={'#4da6ff'} hasLabel={true} labelRTheta={[0.5,0]} labelDiv={<div>p</div>}> </Arrow_2D>

      <Arrow_2D ref={pos2Ref} labelRef={pos2LabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z+0.05]} scale={1.5} theta={0} color={'#cc5200'} hasLabel={true} labelRTheta={[0.4,0]} labelDiv={<div>r</div>}> </Arrow_2D>
      <Arrow_2D ref={vel2Ref} labelRef={vel2LabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z+0.05]} scale={1.5} theta={0} color={'#cc5200'} hasLabel={true} labelRTheta={[0.4,0]} labelDiv={<div>p</div>}> </Arrow_2D>

      <Arrow_2D ref={momRef} labelRef={momLabelRef} visible={false} opacity={0.9} origin={[startPosition.x-v_length/2,startPosition.y,startPosition.z+0.02]} length={1} scale={1} theta={0} color={'#00e64d'} hasLabel={true} labelRTheta={[0.7,150]} labelDiv={<div>r<sub>m</sub></div>}> </Arrow_2D>
      <Line ref={momLineRef} visible={true} points={[new THREE.Vector3(0,0,0.02), new THREE.Vector3(1,0,0.02)]} color={'#00e64d'} lineWidth={3} dashed={true} dashSize={0.05} gapSize={0.02}/>    

      <Arrow_3D ref={angMomRef} labelRef={angMomLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} length={3.5} color={'#ff9900'} hasLabel={true} labelRTheta={[0.6,90]} labelDiv={<div>L</div>}> </Arrow_3D>

      <RightHand ref={handRef} visible={true} position={[0,-3,0]} handRotation={0} scale={0.08}></RightHand>
      <directionalLight ref={dirnLightRef} position={[-10, 3, 9]} intensity={5} />

      <AxisLabelled ref={xAxisRef} visible={true} origin={[startPosition.x,startPosition.y,startPosition.z+0.02]} range={[0,6]} factor={1} labelWidth={25} gap={1} rotationZ={0} skipTicks={true} label={'x'} labelBackground={['#ccffcc','#ccffcc']}> </AxisLabelled>
      <AxisLabelled ref={yAxisRef} visible={true} origin={[startPosition.x,startPosition.y,startPosition.z+0.02]} range={[0,4]} factor={1} labelWidth={25} gap={1} rotationZ={90} label_y_pos={0.5} skipTicks={true} label={'y'} labelBackground={['lightblue','lightblue']} > </AxisLabelled>

      <Circle ref={centerRef} visible={false} position={[startPosition.x+10,startPosition.y,startPosition.z+0.01]} color={'white'} opacity={1} radius={0.2} ></Circle>      

      <Line ref={crossHair1Ref} visible={true} points={[point1, point2]} color={'#0047b3'} lineWidth={2} />
      <Line ref={crossHair2Ref} visible={true} points={[point3, point4]} color={'#0047b3'} lineWidth={2} />

      <Angle_3 ref={thetaRef} labelRef={thetaLabelRef} visible={false} origin={[startPosition.x,startPosition.y,startPosition.z-0.02]} hasLabel={true} fromTheta={0} toTheta={1} labelDiv={<div style={{fontSize:16}}>&theta;</div>} radiusOffset={0.5} labelStyle={{opacity: 0.7}} color={'red'} radius={0.6} ></Angle_3>

    </>

  );
};

export default Lesson;