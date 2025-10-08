import React, { useRef, useEffect, useState, Suspense } from 'react';
import { useSelector } from 'react-redux';
import {smallScreenWidth} from '../../config/paths';
import { Canvas, useFrame  } from '@react-three/fiber'
import {Text, Float, Sparkles, Points, PointMaterial, useGLTF, PerspectiveCamera } from '@react-three/drei';
import Pyramid from './Pyramid';
import {useSpring, animated, config } from '@react-spring/three';
import * as THREE from 'three';

import './Animation.css';

const amplitude = 2;
const maxX = 3*Math.PI;

function Animation () {

  const windowWidth = useSelector(state => state.dbParams.windowWidth);

  const pyramidRef = useRef()
  const sphereRef = useRef()
  const pointLightRef = useRef()
  const sparklesRef = useRef()

  //**********************************************************/
  const Anim = () => {

    const directionRef = useRef(1);
    const plRef = useRef(1);

    /*=== Animation in every frame ===*/
    useFrame ((state,delta) => {

      if (pyramidRef.current) {
        pyramidRef.current.rotation.y += (delta/4);
      }

      if (sphereRef.current) {
        const direction = directionRef.current;
        sphereRef.current.position.y += (delta/10) * direction;
        if (sphereRef.current.position.y > 1 || sphereRef.current.position.y < -1) {
          sphereRef.current.position.y = (sphereRef.current.position.y > 1) ? 1 : sphereRef.current.position.y;
          sphereRef.current.position.y = (sphereRef.current.position.y < -1) ? -1 : sphereRef.current.position.y;
          directionRef.current = -direction;
        }        
      }

      if (pointLightRef.current) {

        /*=== If x position is not defined, set to 0 ===*/
        pointLightRef.current.position.x = (pointLightRef.current.position.x === undefined) ? 0 : pointLightRef.current.position.x;
        pointLightRef.current.position.y = (pointLightRef.current.position.y === undefined) ? 0 : pointLightRef.current.position.y;

        /*=== Set x based on time, set y based on x ===*/
        const direction = plRef.current;
        pointLightRef.current.position.x += (direction*delta);
        pointLightRef.current.position.y = direction * amplitude * (Math.sin(pointLightRef.current.position.x));

        /*=== Sparkles follows the point light ===*/
        sparklesRef.current.position.x = pointLightRef.current.position.x;
        sparklesRef.current.position.y = pointLightRef.current.position.y;

        /*=== Reverse the sine wave once the light hits the x limit ===*/
        if (pointLightRef.current.position.x > maxX || pointLightRef.current.position.x < -maxX) {
          pointLightRef.current.position.x = (pointLightRef.current.position.x > maxX) ? maxX : pointLightRef.current.position.x;
          pointLightRef.current.position.x = (pointLightRef.current.position.x < maxX) ? -maxX : pointLightRef.current.position.x;
          plRef.current = -direction;
        }

      }

    },[]);

    return <></>;
  }

  //**********************************************************/
  const AnimatedText = () => {

    const [text, setText] = useState("Explore Concepts Visually");
  
    useEffect(() => {
      const texts = [
        "Learn through Animation & Interaction",
        "Explore Concepts Visually",
        "Strengthen your fundamentals using interactive modules",
      ];
  
      const interval = setInterval(() => {
        setText(prevText => {
          const currentIndex = texts.indexOf(prevText);
          const nextIndex = (currentIndex + 1) % texts.length;
          return texts[nextIndex];
        });
      }, 5000); // Change text every 10 seconds
  
      return () => clearInterval(interval); // Cleanup interval on component unmount
    }, []);
  
    return (
      <Float speed={0.7} floatIntensity={0.7} rotationIntensity={0.2}>
        <Text
          color={"white"}
          fontSize={0.6}
          position={[0, -3, 0]}
        >
          {text}
        </Text>
      </Float>
    );
  }

  //**********************************************************/
  const Sphere = () => {

    const [sphereHovered, setSphereHovered] = useState(false);    

    const {scale} = useSpring({
      scale: sphereHovered ? 1.50 : 1,
      config: config.molasses,
    });

    const emissive = (sphereHovered ? "orange" : "transparent");
    const emissiveIntensity = (sphereHovered ? 0.3 : 0);

    return (
      <animated.mesh ref={sphereRef} visible={true} position={[0,0,0]} scale={scale} 
        onPointerOver={() => setSphereHovered(true)}
        onPointerOut={() => setSphereHovered(false)}
      >
        <sphereGeometry />
        <meshStandardMaterial color={"orange"} emissive={emissive} emissiveIntensity={emissiveIntensity}/>
      </animated.mesh>
    )
    
  }

  //**********************************************************/
  const Torus = () => {

    const torusRef = useRef()

    const [torusHovered, setTorusHovered] = useState(false);    

    /*=== Animation in every frame ===*/
    useFrame ((state,delta) => {

      if (torusRef.current) {
        const speed = torusHovered ? 6 : 1;

        torusRef.current.rotation.x += (delta/8) * speed;      
        torusRef.current.rotation.z += (delta/8) * speed;        
      }

    });

    return (
      <mesh ref={torusRef} visible={true} position={ [ -6, 0, 0 ] }
        onPointerOver={() => setTorusHovered(true)}
        onPointerOut={() => setTorusHovered(false)}
      >
        <torusGeometry />
        <meshPhongMaterial color={torusHovered ? "#99ff99" : "#99c2ff"} />
      </mesh>
    )
    
  }


  //**********************************************************/
  const Starfield = () => {
    // Generate random star positions
    const numStars = 1000;
    const positions = new Float32Array(numStars * 3);
    for (let i = 0; i < numStars; i++) {
      positions[i * 3] = (Math.random() -0.5) * 80; // X
      positions[i * 3 + 1] = (Math.random()-0.5) * 50; // Y
      positions[i * 3 + 2] = -5 - Math.abs((Math.random()-0.5) * 100); // Z
    }
  
    return (
      <Points positions={positions} stride={3}>
        <PointMaterial
          color="#00ace6"
          size={0.5}
          sizeAttenuation
          depthWrite={false}
          transparent
        />
      </Points>
    );
  }; 
  
  //**********************************************************/
  const Rocket = () => {

    const rocketRef = useRef()
    const rocketLightRef = useRef()

    const [rocketRotation, setRocketRotation] = useState(0);    
    const [rocketHovered, setRocketHovered] = useState(false);    
    const [rocketSpeed, setRocketSpeed] = useState(1);    
    const [colorIndex, setColorIndex] = useState(0);    

    const springs = useSpring({
      scale: (rocketHovered !== undefined && rocketHovered) ? 2 : 1.5,
      config: config.wobbly
    });

    const colors = ['#ffffff','#ff0000','#00ff00','#0000ff','#ffff00','#00ffff'];

    /*=== Animation in every frame ===*/
    useFrame ((state, delta) => {

      let rotationAngle = 0;

      if (rocketRef.current) {
        if (rocketRef.current.position.x >= 14 || rocketRef.current.position.x <= -14) {
          rocketRef.current.position.x = (Math.random() - 0.5)*16;
          rocketRef.current.position.y = -6;

          const radians = THREE.MathUtils.degToRad(-60);
          rotationAngle = (rocketRotation === 0) ? radians : 0;
          rocketRef.current.rotation.z = rotationAngle;

          setRocketRotation((rocketRotation === 0) ? -60 : 0);
          setRocketSpeed(1 + Math.random()*3);
          setColorIndex(Math.floor(Math.random() * colors.length));

        }

        if (rocketRef.current.position.y >= 8 || rocketRef.current.position.y <= -8) {
          rocketRef.current.position.x = (Math.random() - 0.5)*16;
          rocketRef.current.position.y = -6;

          const radians = THREE.MathUtils.degToRad(-60);
          rotationAngle = (rocketRotation === 0) ? radians : 0;
          rocketRef.current.rotation.z = rotationAngle;

          setRocketRotation((rocketRotation === 0) ? -60 : 0);
          setRocketSpeed(1 + Math.random()*3);
          setColorIndex(Math.floor(Math.random() * colors.length));

        }

        const rocketDirection = (rocketRotation === 0) ? -1 : 1;

        rocketRef.current.position.x += rocketDirection * delta/4 * rocketSpeed;
        rocketRef.current.position.y += delta/2 * rocketSpeed;

        rocketLightRef.current.position.x = rocketRef.current.position.x; 
        rocketLightRef.current.position.y = rocketRef.current.position.y; 
        rocketLightRef.current.position.z = rocketRef.current.position.z + 1.0; 

      }

    })

    const rocket = useGLTF('./models/rocket/cartoon_rocket.glb');    
    const intensity = (rocketHovered) ? 30 : 2;

    const color = (colorIndex < colors.length && colorIndex > -1) ? colors[colorIndex] : "#bbff99";

    return (
      <>
          <animated.primitive 
            ref={rocketRef} 
            object={rocket.scene} 
            position={[3,-7,-4]} 
            scale={springs.scale}
            onPointerOver={() => setRocketHovered(true)}
            onPointerOut={() => setRocketHovered(false)}  
          />
          <pointLight ref={rocketLightRef} intensity={ intensity } color={color} />
      </>
    )

  }
        
  //**********************************************************/
  const renderContent = () => {

    const height = (windowWidth < smallScreenWidth) ? 800 : 400;

    return (
      <div className="anim-outer-container" style={{height: height}}>
        <Canvas style={{width: '100%', height: '100%'}}>          

          {/*=== Canvas Background Color ===*/}
          <color args={['#000000']} attach="background" />          

          <PerspectiveCamera makeDefault fov={40} position={[0, 0, 10]} />

          <Anim/>
          
          <pointLight ref={pointLightRef} intensity={ 33.5 } color={"#bbff99"} position={[-6,amplitude,4]}/>
          <ambientLight intensity={ 1.2 } />

          <Torus/>

          <Sphere/>

          <Suspense>
            <Pyramid objRef={pyramidRef}/>
          </Suspense>

          <Float>
            <Text
              color={"salmon"}
              position={[0,3,0]}
            >
              A new, fun way to learn Physics
            </Text>
          </Float>

          <AnimatedText/>

          <Sparkles ref={sparklesRef} size={2.5} scale={[1,1.2,1]} color={"yellow"}/>

          <Starfield />

          <Suspense>
            <Rocket/>
          </Suspense>

        </Canvas>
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
