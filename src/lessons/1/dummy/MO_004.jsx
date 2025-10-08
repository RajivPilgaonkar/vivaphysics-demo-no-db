import React, {useState, useEffect, useRef, Suspense} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame  } from '@react-three/fiber'
import {useControls,button,levaStore,folder } from 'leva';
import {MathJaxContext, MathJax} from 'better-react-mathjax'
import {setRefVisibility, scaleArrow2D, arrowVectorDisplay, tensionVectorRotate, setPulleyStringLength, positionBlockOnIncline, getBlockPointsOnIncline, getBlockPoints, forceVectorRotate, setSpringLength, ballDisplay} from '../../common/Utilities';
import Caption from '../../common/Caption';
import Arrow_2D from '../../common/Arrow_2D';
import Ball from '../../common/Ball';
import Box from '../../common/Box';
import Walking from '../../common/Walking';
import SimpleCart from '../../common/SimpleCart';
import BoxFloor from '../../common/BoxFloor';
import Trees from '../../common/Trees';
import LineDashed from '../../common/LineDashed';
import Dog from '../../common/Dog';

/*=== set for positioning ===*/

/*=== constants ===*/
let startPosition = new THREE.Vector3(-4, -3, 0);

/*=== variables ===*/
let v_captionVisible = false;
let v_pos = 0;
let v_comVisible = false;
let v_massVisible = false;
let v_internalForcesVisible = false;
let v_systemVisible = false;
let v_displacementVisible = false;
let v_relDisplacementVisible = false;
let v_animate = false;
let v_masses = [40,20];
let cartLength = 8;
let v_maxLen = cartLength - v_masses[0]*cartLength/(v_masses[0]+v_masses[1]);
let v_man = 0.2;
let v_totalTimeTaken = v_maxLen/v_man;

const captionsArray = [
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            F_{ext} &= 0 \\\\
            a_{COM} &= 0 \\\\
            v_{COM} &= \\text{constant} \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [4,2.5,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            x_{com} &= \\frac{m_Mx_M + m_Cx_C}{m_M+m_C} \\\\[5pt]
            \\Delta x_{com} &= \\frac{m_M \\Delta x_M + m_C \\Delta x_C}{m_M+m_C} \\\\
            0 &= \\frac{m_M \\Delta x_M + m_C \\Delta x_C}{m_M+m_C} \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [4,2,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            m_M \\Delta x_M + m_C \\Delta x_C &= 0 \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [4,2.5,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            m_M &= 40kg \\\\
            m_C &= 20kg \\\\
            \\Delta x_M &= 1m \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [4,2.5,0.03]
  },
  {
    caption: [
      <div style={{color: 'black', fontSize: 20}}><MathJaxContext><MathJax inline dynamic>{
        `\
          \\begin{aligned}
            m_M \\Delta x_M + m_C \\Delta x_C &= 0 \\\\
            40(1) + 20(\\Delta x_C) &= 0 \\\\
            \\Delta x_C &= -2m \\\\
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
            m_M &= 40kg \\\\
            m_C &= 20kg \\\\
            \\Delta x_{M/C} &= 3m \\\\[6pt]
            x_M - x_C &= 3m \\\\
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
            m_M \\Delta x_M + m_C \\Delta x_C &= 0 \\\\
            40 (\\Delta x_C + 3) + 20 \\Delta x_C &= 0 \\\\
            \\Delta x_C &= -2m \\\\
            \\Delta x_M &= 1m \\\\
          \\end{aligned}
          \
        `}</MathJax></MathJaxContext></div>
    ], captionWidth: 200, captionPosition: [4.5,2.5,0.03]
  },

]

function Lesson (props) {

  const [captionVisible, setCaptionVisible] = useState(false);  
  const [captionIdx, setCaptionIdx] = useState(1);  
  const [stringVisible, setStringVisible] = useState(false);  
  const [key, setKey] = useState(0);

  const captionRef = useRef();
  const ball_com_Ref = useRef();
  const ball_com_labelRef = useRef();
  const boxRef = useRef();
  const ball_a_Ref = useRef();
  const ball_a_LabelRef = useRef();
  const ball_b_Ref = useRef();
  const ball_b_LabelRef = useRef();
  const aRef = useRef();
  const aLabelRef = useRef();
  const bRef = useRef();
  const bLabelRef = useRef();
  const forceRef = useRef();
  const forceLabelRef = useRef();
  const fabRef = useRef();
  const fabLabelRef = useRef();
  const fbaRef = useRef();
  const fbaLabelRef = useRef();
  const manRef = useRef();
  const cartRef = useRef();
  const boxFloorRef = useRef();
  const treesRef = useRef();
  const lineDashed1Ref = useRef();
  const lineDashed2Ref = useRef();
  const dxmRef = useRef();
  const dxmLabelRef = useRef();
  const dxcRef = useRef();
  const dxcLabelRef = useRef();
  const xmcRef = useRef();
  const xmcLabelRef = useRef();
  const dogRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));
  
  useControls({
    "params": folder({  
      "1-pos": {value: v_pos, min: 0, max: v_maxLen, step: 0.01, onChange: (value) => onPosChange(value), label:"pos"},
      "2-caption index": {
        value: 1, options: [1,2,3,4,5,6,7], onChange: (value) => onCaptionsIdxChange(value), render: () => props.mode === 1, label:"caption index"},    
      }),
    "show/hide": folder({  
      "1-caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1, label:"caption"},
      "2-system": {value: v_systemVisible, onChange: (value) => onSystemVisibleChange(value), label:"system"},
      "3-com": {value: v_comVisible, onChange: (value) => onComVisibleChange(value), label:"com"},
      "4-mass": {value: v_massVisible, onChange: (value) => onMassVisibleChange(value), label:"mass"},
      "5-internal F": {value: v_internalForcesVisible, onChange: (value) => onInternalForcesVisibleChange(value), label:"internal F"},
      "6-disp": {value: v_displacementVisible, onChange: (value) => onDisplacementVisibleChange(value), label:"disp"},
      "7-rel disp": {value: v_relDisplacementVisible, onChange: (value) => onRelDisplacementVisibleChange(value), label:"rel disp"},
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

    const manAnimate = (manRef.currentTime <= v_totalTimeTaken) ? true : false;
    if (!manAnimate) {manRef.animate = false}
    if (manAnimate) {manRef.currentTime += delta} 
    if (manRef.current && manAnimate && manRef.animate) {
      /*=== set positions of vel vector, angles ===*/
      v_pos = v_man*manRef.currentTime;
      setPositionsOfRelated();
    } else {
      v_animate = false;
      setKey(prev=>prev+1);  
    }

  },[]);  

  /*==================================================================*/
  const initializeParams = () => {
    v_captionVisible = false;
    v_pos = 0;
    v_comVisible = false;
    v_internalForcesVisible = false;
    v_systemVisible = false;
    v_displacementVisible = false;
    v_relDisplacementVisible = false;
    v_animate = false;
    v_massVisible = false;
    v_masses = [40,20];
    cartLength = 8;
    v_maxLen = cartLength - v_masses[0]*cartLength/(v_masses[0]+v_masses[1])
    v_man = 0.2;
    v_totalTimeTaken = v_maxLen/v_man;
  }

  /*==================================================================*/
  const scene1 = () => {

    initializeParams();

    /*=== position ===*/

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
  const onSystemVisibleChange = (value) => {
    v_systemVisible = value;

    boxRef.current.visible = value;

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const onComVisibleChange = (value) => {
    v_comVisible = value;

    ballDisplay(ball_com_Ref, ball_com_labelRef, value);

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const onMassVisibleChange = (value) => {
    v_massVisible = value;

    ballDisplay(ball_a_Ref, ball_a_LabelRef, value);
    ballDisplay(ball_b_Ref, ball_b_LabelRef, value);

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const onInternalForcesVisibleChange = (value) => {
    v_internalForcesVisible = value;

    arrowVectorDisplay(fabRef,fabLabelRef,value);
    arrowVectorDisplay(fbaRef,fbaLabelRef,value);

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const onDisplacementVisibleChange = (value) => {
    v_displacementVisible = value;

    arrowVectorDisplay(dxmRef,dxmLabelRef,value);
    arrowVectorDisplay(dxcRef,dxcLabelRef,value);

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const onRelDisplacementVisibleChange = (value) => {
    v_relDisplacementVisible = value;

    arrowVectorDisplay(xmcRef,xmcLabelRef,value);
    dogRef.current.visible = value;

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const moveBall = () => {        
    manRef.animate = true;
    manRef.currentTime = 0;    
    v_animate = true;
    setKey(prev=>prev+1);  

    setPositionsOfRelated();

  }

  /*==================================================================*/
  const setPositionsOfRelated = () => {

    manRef.current.position.x = startPosition.x + v_pos;
    cartRef.current.position.x = startPosition.x + cartLength/2 - v_pos*v_masses[0]/v_masses[1];

    boxRef.current.position.x = cartRef.current.position.x;

    ball_a_Ref.current.position.x = manRef.current.position.x;
    ball_b_Ref.current.position.x = cartRef.current.position.x;

    if (v_comVisible && !v_massVisible) {
      forceRef.current.position.x = ball_com_Ref.current.position.x-1-0.2;
      forceRef.current.position.y = ball_com_Ref.current.position.y;
    } else {
      forceRef.current.position.x = boxRef.current.position.x - 3 - 1;
      forceRef.current.position.y = boxRef.current.position.y;
    }

    fabRef.current.position.x = manRef.current.position.x;
    fabRef.current.position.y = manRef.current.position.y + 0.3;

    fbaRef.current.position.x = manRef.current.position.x;
    fbaRef.current.position.y = cartRef.current.position.y + 0.3;

    dxmRef.current.position.x = startPosition.x;
    dxmRef.current.position.y = startPosition.y + 4;
    scaleArrow2D({ref: dxmRef, scale: v_pos});

    dxcRef.current.position.x = startPosition.x + cartLength/2;
    dxcRef.current.position.y = startPosition.y + 5;
    scaleArrow2D({ref: dxcRef, scale: v_pos*v_masses[0]/v_masses[1]});

    xmcRef.current.position.x = cartRef.current.position.x - cartLength/2;
    xmcRef.current.position.y = startPosition.y + 1;
    scaleArrow2D({ref: xmcRef, scale: v_pos-(-2*v_pos)});

    dogRef.current.position.x = cartRef.current.position.x - cartLength/2 + 0.5;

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

      <BoxFloor ref={boxFloorRef} size={[36,3,6]} position={[startPosition.x,startPosition.y-1.6,startPosition.z]}></BoxFloor>

      <Box ref={boxRef} visible={false} position={[startPosition.x+4,startPosition.y+1.45,startPosition.z+0.52]} size={[10,3,0.08]} color={"#85e085"} hasLabel={false} opacity={0.3}></Box>

      <Ball ref={ball_a_Ref} labelRef={ball_a_LabelRef} visible={v_massVisible} position={[startPosition.x,startPosition.y+2.7,startPosition.z]} radius={0.15} color={"#009900"} hasLabel={true} labelRTheta={[0.6,90,0]} labelDiv={<div>man</div>} labelStyle={{background: '#b3d1ff'}}></Ball>
      <Ball ref={ball_b_Ref} labelRef={ball_b_LabelRef} visible={v_massVisible} position={[startPosition.x,startPosition.y+2.7,startPosition.z]} radius={0.15} color={"#009900"} hasLabel={true} labelRTheta={[0.6,90,0]} labelDiv={<div>cart</div>} labelStyle={{background: '#b3d1ff'}}></Ball>

      <Ball ref={ball_com_Ref} labelRef={ball_com_labelRef} visible={v_comVisible} position={[startPosition.x+0.33*(0.5*cartLength),startPosition.y+2.7,startPosition.z]} radius={0.2} color={"red"} opacity={1} hasLabel={false} labelRTheta={[0.6,90,0]} labelDiv={<div>COM</div>} labelStyle={{background: '#b3d1ff'}}></Ball>

      <Arrow_2D ref={aRef} labelRef={aLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z+0.02]} length={1} scale={1} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.5,90]} labelDiv={<div>r<sub>A</sub></div>}> </Arrow_2D>
      <Arrow_2D ref={bRef} labelRef={bLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z+0.02]} length={1} scale={1} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.5,90]} labelDiv={<div>r<sub>B</sub></div>}> </Arrow_2D>

      <Arrow_2D ref={forceRef} labelRef={forceLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z+0.1]} length={1} scale={1} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.5,-90]} labelDiv={<div>F</div>}> </Arrow_2D>

      <Arrow_2D ref={fabRef} labelRef={fabLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z+0.1]} length={1} scale={1} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>F<sub>M,C</sub></div>}> </Arrow_2D>
      <Arrow_2D ref={fbaRef} labelRef={fbaLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z+0.1]} length={1} scale={1} theta={180} color={'#ff6600'} hasLabel={true} labelRTheta={[0.6,0]} labelDiv={<div>F<sub>C,M</sub></div>}> </Arrow_2D>

      <Arrow_2D ref={dxmRef} labelRef={dxmLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z+0.02]} length={1} scale={1} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.5,90]} labelDiv={<div>&Delta;x<sub>m</sub></div>}> </Arrow_2D>
      <Arrow_2D ref={dxcRef} labelRef={dxcLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z+0.02]} length={1} scale={1} theta={180} color={'#ff6600'} hasLabel={true} labelRTheta={[0.5,-90]} labelDiv={<div>&Delta;x<sub>c</sub></div>}> </Arrow_2D>
      <Arrow_2D ref={xmcRef} labelRef={xmcLabelRef} visible={false} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z+0.02]} length={1} scale={1} theta={0} color={'#ff6600'} hasLabel={true} labelRTheta={[0.5,90]} labelDiv={<div>x<sub>m/c</sub></div>}> </Arrow_2D>

      {/*=== Man Walking ===*/}
      <Walking ref={manRef} visible={true} scale={0.9} position={[startPosition.x+0.2,startPosition.y+0.5,startPosition.z]} rotation={[0,Math.PI/2,0]} animate={v_animate}> </Walking>
      <Dog ref={dogRef} visible={true} scale={0.5} position={[startPosition.x+0.5,startPosition.y+0.5,startPosition.z-0.2]} rotation={[0,Math.PI/2,0]} > </Dog>

      {/*=== Cart ===*/}
      <SimpleCart ref={cartRef} position={[startPosition.x+cartLength/2,startPosition.y+0.3,startPosition.z]} size={[cartLength,0.3,1]} wheelRadius={0.20}></SimpleCart>        

      {/*=== Trees ===*/}
      <Trees ref={treesRef} visible={true} scale={1.0} position={[startPosition.x+3.2, startPosition.y+1.8, startPosition.z - 0.6]} radius={0.2} numTrees={1} treeGap={6}> </Trees>

      <LineDashed ref={lineDashed1Ref} visible={true} opacity={0.3} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={5} angle={90} lineWidth={0.1} color={'lightblue'} hasLabel={false} labelRTheta={[0.7,10,0]} labelDiv={<div>A</div>}> </LineDashed>
      <LineDashed ref={lineDashed2Ref} visible={true} opacity={0.3} origin={[startPosition.x+cartLength/2,startPosition.y,startPosition.z]} scale={5} angle={90} lineWidth={0.1} color={'lightblue'} hasLabel={false} labelRTheta={[0.7,-10,0]} labelDiv={<div>B</div>}> </LineDashed>

    </>

  );
};

export default Lesson;