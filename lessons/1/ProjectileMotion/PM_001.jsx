import React, {useState, useEffect, useRef} from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues} from '../../../actions';
import * as THREE from 'three';
import { useFrame  } from '@react-three/fiber'
import { Points, PointMaterial  } from '@react-three/drei';
import {useControls,button } from 'leva';
import { useSpring, animated, easings } from '@react-spring/three';
import {getFlightTime, getFlightRange, getFlightMaxHeight} from './common/UtilityFunctions'
import {setPointsFarAway, setRefVisibility} from '../../common/Utilities';
import BoxFloor from '../../common/BoxFloor';
import Ball from '../../common/Ball';
import Arrow2D from '../../common/Arrow2D';
import TrackStraightLines from '../../common/TrackStraightLines';
import Dimension from '../../common/Dimension';
import Caption from '../../common/Caption';

/*=== constants ===*/
const startPosition = new THREE.Vector3(-7, -2, 0);
const _gravity = 10;
const displacementFactor = 3.5;

/*=== variables ===*/
let v_u = 20;
let v_theta = 90;
let v_trackVisible = false;
let v_heightDimVisible = false;
let v_rangeDimVisible = false;
let v_velVectorVisible = false;
let v_captionVisible = false;

const numStars = 1000;
const positions = new Float32Array(numStars * 3);
setPointsFarAway(numStars,positions);

let dimScaleHeight = 1;
let dimScaleRange = 1;
let caption = [<></>];

function Lesson (props) {

  const [trackStraightLineVisible, setTrackStraightLineVisible] = useState(false);  
  const [heightDimVisible, setHeightDimVisible] = useState(false);  
  const [rangeDimVisible, setRangeDimVisible] = useState(false);  
  const [velVectorVisible, setVelVectorVisible] = useState(false);  
  const [captionVisible, setCaptionVisible] = useState(false);  

  const sphereRef = useRef();
  const ballRef = useRef();
  const pointsRef = useRef();
  const trackStraightLinesRef = useRef();
  const dimHeightRef = useRef();
  const dimRangeRef = useRef();
  const vecRef = useRef();
  const captionRef = useRef();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({formula: ``}));

  // leva -- parameters
  const {} = useControls({ 
    speed: {value: v_u, min: 15, max: 25, step: 5, onChange: (value) => onVelocityChange(value)},
    angle: {value: v_theta, min: 30, max: 90, step: 30, onChange: (value) => onThetaChange(value)},
  })

  // leva -- show/hide
  const {} = useControls('show / hide',{ 
    track: {value: v_trackVisible, onChange: (value) => onTrackVisibleChange(value), render: () => props.mode === 1},
    "height dim" : {value: v_heightDimVisible, onChange: (value) => onHeightDimVisibleChange(value), render: () => props.mode === 1},
    "range dim" : {value: v_rangeDimVisible, onChange: (value) => onRangeDimVisibleChange(value), render: () => props.mode === 1},
    "vel vec" : {value: v_velVectorVisible, onChange: (value) => onVelVectorVisibleChange(value), render: () => props.mode === 1},
    "caption": {value: v_captionVisible, onChange: (value) => onCaptionVisibleChange(value), render: () => props.mode === 1}
  })

  // leva -- scenes
  const sceneConfig = (props.mode === 1) ? 
  { 
    "scene_1": button(() => {scene1()}),
    "scene_2": button(() => {scene2()}),
    "scene_3": button(() => {scene3()}),
    "scene_4": button(() => {scene4()}),
    "scene_5": button(() => {scene5()}),
  } : {};
  const {} = useControls('scenes',sceneConfig)


  // leva -- animations
  const animConfig = (props.mode === 1) ? {
    "launch": button(() => {launchProjectile()}),    
    "bottom to top": button(() => {launchProjectileBottomToTop()}),    
    "top to bottom": button(() => {launchProjectileTopToBottom()}),    
  } : {
    "launch": button(() => {launchProjectile()}),    
  }
  const {} = useControls('animations',animConfig);


  // Initialize
  useEffect (() => {
    scene1();
  },[])

  // Initialize
  useEffect (() => {
    if (props.mode === 1) {
      scene1();
    } else {
      scenePractice();
    }
  },[props.mode])

  /*=== Animation in every frame ===*/
  useFrame ((state,delta) => {

    if (vecRef.current) {
      vecRef.current.rotation.z = v_theta*Math.PI/180;
    }
    
    const ballAnimate = (ballRef.currentTime<=ballRef.totalTimeTaken) ? true : false;
    if (!ballAnimate) {ballRef.animate = false}
    if (ballAnimate) {ballRef.currentTime += delta} 
    if (ballRef.current && ballAnimate && ballRef.animate) {
      ballRef.current.position.y = ballRef.startPosition.y + (ballRef.u*Math.sin(ballRef.theta*Math.PI/180)*ballRef.currentTime - 0.5*_gravity*ballRef.currentTime*ballRef.currentTime)/displacementFactor;      
      ballRef.current.position.x = ballRef.startPosition.x + (ballRef.u*Math.cos(ballRef.theta*Math.PI/180)*ballRef.currentTime)/displacementFactor;      

      const currentPos = new THREE.Vector3(ballRef.current.position.x,ballRef.current.position.y,ballRef.current.position.z);
      if (currentPos.distanceTo(ballRef.prevPosition) > 0.3) {
        pointsRef.current.geometry.attributes.position.array[ballRef.positionIndex*3] = ballRef.current.position.x;
        pointsRef.current.geometry.attributes.position.array[ballRef.positionIndex*3+1] = ballRef.current.position.y;
        pointsRef.current.geometry.attributes.position.array[ballRef.positionIndex*3+2] = ballRef.current.position.z;
  
        pointsRef.current.geometry.attributes.position.needsUpdate = true; // Mark for update
  
        ballRef.positionIndex++;
        ballRef.prevPosition.x = ballRef.current.position.x;
        ballRef.prevPosition.y = ballRef.current.position.y;
        ballRef.prevPosition.z = ballRef.current.position.z;
  
      }
    }

  },[]);

  /*==================================================================*/
  const scene1 = () => {

    /*=== position ===*/
    ballRef.current.position.x = 0;
    ballRef.current.position.y = startPosition.y;

    /*=== animation params ===*/
    v_u = 20;
    v_theta = 90;
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.prevPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    clearTrack();

    /*=== visible ===*/
    setRefVisibility([ballRef],true);
    setRefVisibility([sphereRef,dimHeightRef,dimRangeRef,vecRef,trackStraightLinesRef],false)
    /*=== This has to be handled differently due to its attached label ===*/
    setVelVectorVisible(false);

  }

  /*==================================================================*/
  const scene2 = () => {

    /*=== position ===*/
    sphereRef.current.position.x = startPosition.x+1.2; 
    sphereRef.current.position.y  = startPosition.y; 
    sphereRef.current.position.z = startPosition.z;

    /*=== animation params ===*/
    v_theta = 60;
    clearTrack();

    /*=== visible ===*/
    setRefVisibility([sphereRef],true);
    setRefVisibility([ballRef,dimHeightRef,dimRangeRef,vecRef,trackStraightLinesRef],false)
    setVelVectorVisible(false);

  }

  /*==================================================================*/
  const scene3 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    /*=== animation params ===*/
    v_u = 20;
    v_theta = 60;
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.prevPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    clearTrack();

    /*=== visible ===*/
    setRefVisibility([ballRef],true);
    setRefVisibility([sphereRef,dimHeightRef,dimRangeRef,vecRef,trackStraightLinesRef],false)
    setVelVectorVisible(false);

  }

  /*==================================================================*/
  const scene4 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    /*=== position of the range dimension ===*/
    v_u = 20;
    v_theta = 60;
    const range = getFlightRange(v_u,v_theta,_gravity) / displacementFactor;
    dimRangeRef.current.position.x = startPosition.x + range/2;
    dimRangeRef.current.position.y = startPosition.y-0.5;
    dimRangeRef.current.position.z = startPosition.z;
    dimRangeRef.current.visible = true;
    dimScaleRange = range/2;

    /*=== position of the height dimension ===*/
    const height = getFlightMaxHeight(v_u,v_theta,_gravity) / displacementFactor;
    dimHeightRef.current.position.x = startPosition.x + range/2;
    dimHeightRef.current.position.y = startPosition.y + height/2;
    dimHeightRef.current.position.z = startPosition.z;
    dimHeightRef.current.visible = true;
    dimScaleHeight = height/2;

    /*=== animation params ===*/
    v_u = 20;
    v_theta = 60;
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.prevPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    clearTrack();

    /*=== visible ===*/
    setRefVisibility([ballRef],true);
    setRefVisibility([sphereRef,dimHeightRef,dimRangeRef,vecRef,trackStraightLinesRef],false)
    setVelVectorVisible(false);

  }


  /*==================================================================*/
  const scene5 = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    /*=== animation params ===*/
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.prevPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    clearTrack();

    /*=== visible ===*/
    setRefVisibility([ballRef],true);
    setRefVisibility([sphereRef,dimHeightRef,dimRangeRef,vecRef,trackStraightLinesRef],false)
    setVelVectorVisible(false);

    /*=== caption ===*/
    caption = [<div style={{fontSize: 20}}>The trajectory of a projectile depends on its <strong style={{ color: 'red' }}>initial speed</strong> and <strong style={{ color: 'red' }}>angle</strong> of launch</div>]

  }

  /*==================================================================*/
  const scenePractice = () => {

    /*=== position ===*/
    ballRef.current.position.x = startPosition.x;
    ballRef.current.position.y = startPosition.y;

    /*=== animation params ===*/
    v_u = v_u;
    v_theta = v_theta;
    ballRef.u = v_u;
    ballRef.theta = v_theta;
    ballRef.animate = false;
    ballRef.currentTime = 0;
    ballRef.startPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    ballRef.prevPosition = new THREE.Vector3(ballRef.current.position.x, ballRef.current.position.y, ballRef.current.position.z);
    clearTrack();

    /*=== visible ===*/
    setRefVisibility([ballRef],true);
    setRefVisibility([sphereRef,dimHeightRef,dimRangeRef,vecRef,trackStraightLinesRef],false)
    setVelVectorVisible(false);

  }


  /*==================================================================*/
  const launchProjectile = () => {        
    ballRef.currentTime = 0;
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity);
    ballRef.animate = true;
    ballRef.positionIndex = 0;

    //setVelVectorVisible(false);
    clearTrack();
  }

  /*==================================================================*/
  const launchProjectileBottomToTop = () => {
    ballRef.currentTime = 0;
    ballRef.totalTimeTaken = getFlightTime(v_u, v_theta, _gravity)/2;
    ballRef.animate = true;
    ballRef.positionIndex = 0;
    clearTrack();
  }

  /*==================================================================*/
  const launchProjectileTopToBottom = () => {
    const totalFlightTime = getFlightTime(v_u,v_theta,_gravity);
    ballRef.currentTime = totalFlightTime/2;
    ballRef.totalTimeTaken = totalFlightTime;
    ballRef.animate = true;
    ballRef.positionIndex = 0;
    clearTrack();
  }

  /*==================================================================*/
  const onVelocityChange = (value) => {
    v_u = value;
    ballRef.u = v_u;
  }

  /*==================================================================*/
  const onThetaChange = (value) => {
    v_theta = value;
    ballRef.theta = v_theta;
  }

  /*==================================================================*/
  const onTrackVisibleChange = (value) => {
    v_trackVisible = value;
    trackStraightLinesRef.current.visible = value;
    setTrackStraightLineVisible(value);
  }

  /*==================================================================*/
  const onHeightDimVisibleChange = (value) => {
    v_heightDimVisible = value;
    dimHeightRef.current.visible = value;
    setHeightDimVisible(value);
  }

  /*==================================================================*/
  const onRangeDimVisibleChange = (value) => {
    v_rangeDimVisible = value;
    dimRangeRef.current.visible = value;
    setRangeDimVisible(value);
  }

  /*==================================================================*/
  const onVelVectorVisibleChange = (value) => {
    v_velVectorVisible = value;
    vecRef.current.visible = value;
    setVelVectorVisible(value);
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
  const clearTrack = () => {
    const positionArray = pointsRef.current.geometry.attributes.position.array;
    setPointsFarAway(numStars,positionArray);
  }

  /*=== React Spring =================================================*/
  // Set up the spring animation
  const [spring, api] = useSpring(() => ({
    position: [startPosition.x+1.2, startPosition.y, startPosition.z],
    config: { duration: 2500, easing: easings.easeOutQuad },
  }));

  // Function to trigger the animation
  const triggerAnimation = () => {
    api.start({
      from: { position: [startPosition.x+1.2, startPosition.y, startPosition.z] },
      to: async (next) => {
        await next({ position: [0, 2.5, 0], config: { duration: 2500, easing: easings.easeOutQuad } });
        await next({ position: [-(startPosition.x+1.2), startPosition.y, 0], config: { duration: 2500, easing: easings.easeInQuad } });
      },
    });
  };

  return (
    <>
      <BoxFloor ></BoxFloor>

      {/*=== Main ball ===*/}
      <Ball ref={ballRef} position={[0,-2,0]} scale={0.2} color={'#85e085'} ></Ball>

      {/*=== Track for Main Ball ===*/}
      <Points ref={pointsRef} positions={positions}>
        <PointMaterial
          color="#00ace6"
          size={0.2}
          transparent
        />
      </Points>

      {/*=== Velocity vector ===*/}
      <Arrow2D ref={vecRef} visible={velVectorVisible} opacity={0.9} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={3} theta={60} color={'#66ffcc'} hasLabel={true} labelRTheta={[0.8,0]} labelDiv={<div>v</div>}> </Arrow2D>

      {/*=== Ball which travels in straight line -- React-Spring ===*/}
      <animated.mesh
        ref={sphereRef}
        visible={true}
        scale={0.5}
        position={spring.position}  // Use the spring position
        onClick={triggerAnimation}  // Trigger animation on click
      >
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color="orange" />
      </animated.mesh>

      {/*=== Track for ball in straight line ===*/}
      <TrackStraightLines visible={trackStraightLineVisible} segments={[[startPosition.x+1.2, startPosition.y, startPosition.z],[0, 2.5, 0],[-(startPosition.x+1.2), startPosition.y, 0]]} ref={trackStraightLinesRef}></TrackStraightLines>

      {/*=== Range Dimension ===*/}
      <Dimension visible={rangeDimVisible} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={dimScaleRange} ref={dimRangeRef} theta={0} color={'#66ffcc'} hasLabel={false} > </Dimension>

      {/*=== Height Dimension ===*/}
      <Dimension visible={heightDimVisible} origin={[startPosition.x,startPosition.y,startPosition.z]} scale={dimScaleHeight} ref={dimHeightRef} theta={90} color={'#66ffcc'} hasLabel={false} > </Dimension>

      {/*=== Height Dimension ===*/}
      <Caption
        ref={captionRef}
        minWidth={400}
        center={true}
        headerDiv={null}
        style={{visibility: (captionVisible) ? 'visible' : 'hidden'}}
        labelDiv={caption}
      />

    </>

  );
};

export default Lesson;
