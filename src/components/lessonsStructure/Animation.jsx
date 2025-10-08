import React, { useRef, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber'
import { PerspectiveCamera, OrbitControls } from '@react-three/drei'
import {useSpring, animated, config, easings } from '@react-spring/three';
import { useSpring as useSpringWeb, animated as animatedWeb } from '@react-spring/web';
import { useLoader } from '@react-three/fiber'
import { TextureLoader } from 'three/src/loaders/TextureLoader'
import Hemisphere from './Hemisphere'
import {Physics, RigidBody} from "@react-three/rapier";
import {loadComponent} from './DynamicImport';
import * as THREE from 'three'
import {MathJax} from 'better-react-mathjax'


import './Animation.css';

const amplitude = 2;

function Animation () {

  const [lessonIndex,setLessonIndex] = useState(0);
  const [LessonComponent, setLessonComponent] = useState(null);

  const [colorMap, displacementMap, normalMap, aoMap] = useLoader(TextureLoader, 
    ['./textures/rock_tile_floor_diff_1k.jpg','./textures/rock_tile_floor_disp_1k.jpg','./textures/rock_tile_floor_nor_gl_1k.jpg',
     './textures/rock_tile_floor_ao_1k.jpg'
    ])

  useEffect(() => {
    colorMap.needsUpdate = true;
  },[colorMap])  

  //**********************************************************/
  const Sphere = () => {
    const sphereRef = useRef()
    const [sphereHovered, setSphereHovered] = useState(false);    

    const {scale} = useSpring({
      scale: sphereHovered ? 0.50 : 0.25,
      config: config.wobbly
    });

    //const { position } = useSpring({
    //  from: { position: [-3, 0, 0] },  // Starting position
    //  to: [{ position: [5, 0, 0] },    // Ending position (5 units to the right)
    //       { position: [7, 0, 0] }],    // Ending position (5 units to the right)
    //  config: { duration: 5000, easing: easings.easeOutSine  }      // Duration of 3 seconds
    //});
    
    /*=== Using API ===*/
    //const [springs, api] = useSpring(() => ({
    //  from: { x: 0, rotateZ: 0 },
    //}))

    //const handleClick = () => {
    //  api.start({
    //    from: {
    //      x: 0, rotateZ: 0
    //    },
    //    to: {
    //      x: 100, rotateZ: 360
    //    },
    //  })
    //}

    /*=== Using API ===*/
    //const [opacity, api] = useSpring(() => ({
    //  from: { opacity: 1 },
    //}))

    //const handleClick = () => {
    //  api.start({
    //    from: {
    //      opacity: 1
    //    },
    //    to: {
    //      opacity: 0
    //    },
    //  })
    //}
  
    

    //const { position } = useSpring({
    //  from: { position: [0, 0, 0] },  // Starting position
    //  to: [ async (next) => {
    //      await next({ position: [3, 3, 0], config: { duration: 2500, easing: easings.easeOutQuad } });
    //      await next({ position: [6, 0, 0], config: { duration: 2500, easing: easings.easeInQuad } });
    //    }],
    //  config: { duration: 5000 }      // Duration of 3 seconds
    //});    

    return (
      <animated.mesh ref={sphereRef} visible={true} position={[0,0,0]} scale={scale} 
        onPointerOver={() => setSphereHovered(true)}
        onPointerOut={() => setSphereHovered(false)}
      >
        <sphereGeometry/>
        <meshStandardMaterial color="orange" /*opacity={opacity} transparent={true}*//>
      </animated.mesh>
    )
    
  }

  //**********************************************************/
  const changeLesson = async () => {

    let index = lessonIndex;

    index = (index < 2) ? index+1 : 0;
    setLessonIndex(index);

    const component = (index > 0) ? await loadComponent(index) : null;
    setLessonComponent(() => component);

  }

  //**********************************************************/
  const MathDiv = () => {
    const [divClicked, setDivClicked] = useState(false);    

    const isDivClicked = () => {(divClicked) ? setDivClicked(false) : setDivClicked(true)};
    const top = (divClicked) ? 0 : -100;

    const formula = `\\( E = mc^2 * \\textcolor{yellow}\\alpha_n \\)`;

    const styles = useSpringWeb({
      from: { opacity: 0, top: 0, rotateZ: 0/*, transform: 'translateY(-200px)'*/ },
      to: { opacity: 1, top: 100, rotateZ: 360/*, transform: 'translateY(0px)'*/ },
      config: { duration: 2000, easing: easings.easeOutSine }, // Animation duration
    });    

    return (
      <animatedWeb.div style={{...styles, position: 'fixed', left: 0, width: '100%', height: 200, zIndex: 100}} 
        onClick={isDivClicked}
      >
        <h2 style={{color: 'white', fontSize: 36}}><MathJax >{formula}</MathJax></h2>
      </animatedWeb.div>

    )
    
  }

        
  //**********************************************************/
  const renderContent = () => {

    return (
      <div className="anim-outer-container" style={{height: 600, width: '100%', flexDirection: 'column'}}>

        <MathDiv />

        <Canvas style={{width: '100%', height: '90%', border: '1px red solid'}}>          

          <OrbitControls/>

          {/*=== Canvas Background Color ===*/}
          <color args={['#000000']} attach="background" />          

          <PerspectiveCamera makeDefault fov={40} position={[0, 0, 10]} />

          <ambientLight intensity={ 1.2 } />
          <pointLight intensity={35} position={[0,-1,0]} />

          {LessonComponent === null &&

            <Physics debug={false}>

            <RigidBody colliders="ball" restitution={0.5} friction={0} damping={0}>
              <Sphere/>
            </RigidBody>

            <RigidBody type="fixed" colliders="trimesh" restitution={0.5} friction={0} damping={0}>
              <Hemisphere/>
            </RigidBody>

            <RigidBody type="fixed">
              <mesh position={[0,-3,0]}>
                <boxGeometry args={[5,0.2,5]} />
                <meshStandardMaterial color="limegreen" />
              </mesh>
            </RigidBody>

            </Physics>

          }

          {LessonComponent !== null &&
            <LessonComponent></LessonComponent>
          } 


        </Canvas>
        <div onClick={changeLesson}>Change Lesson</div>
      </div>
    )

  }

  return (
    <>
      {renderContent()}
    </>
  )

}

export default Animation;
