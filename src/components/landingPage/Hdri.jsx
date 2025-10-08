import React, { useRef, useEffect, useState } from 'react';
import { forwardRef } from 'react';
import { useSelector } from 'react-redux';
import {smallScreenWidth} from '../../config/paths';
import { Canvas } from '@react-three/fiber'
import { useFrame} from '@react-three/fiber'
import { Environment, OrbitControls} from '@react-three/drei';
import { PerspectiveCamera } from '@react-three/drei'
import TopPlane from './TopPlane';

import './Hdri.css';

const amplitude = 2;
let totalAngle = 0;

function Hdri () {

  const windowWidth = useSelector(state => state.dbParams.windowWidth);

  const sphereRef = useRef()

  const [sphereHovered, setSphereHovered] = useState(false);    

  /*=== Initialization ===*/
  useEffect(() => {

    if (sphereRef.current) {
      sphereRef.current.position.x = 0;
      sphereRef.current.position.y = 0;  
    }

  }, []);


  //**********************************************************/
  const BubbleSphere = forwardRef((props, ref) => {

    /*=== Animation in every frame ===*/
    useFrame ((state,delta) => {

      if (ref.current) {
        totalAngle += delta/10;
        if (totalAngle > 2*Math.PI) {
          totalAngle -= 2*Math.PI;
        }
        ref.current.position.x = amplitude * Math.cos(totalAngle);
        ref.current.position.y = amplitude * Math.sin(totalAngle);

        ref.current.material.opacity = (sphereHovered ? 0.5 : null);
        ref.current.material.transparent = (sphereHovered ? true : false);
      }
      
    },[]);

    return (          
      <mesh ref={ref} position={[0,0,0]}
        onPointerOver={() => setSphereHovered(true)}
        onPointerOut={() => setSphereHovered(false)}
      >
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial
          color="red"
          metalness={1.0}
          roughness={0.2} 
          transparent // Ensure the material is set to transparent initially
          opacity={1} // Initial opacity              
        />
      </mesh>
    )

  })

        
  //**********************************************************/
  const renderContent = () => {

    const height = (windowWidth < smallScreenWidth) ? 800 : 400;

    return (
      <div className="anim-outer-container" style={{height: height}}>
        <Canvas style={{width: '100%', height: '100%'}}>          

          {/*=== Canvas Background Color ===*/}
          <color args={['#000000']} attach="background" />          

          <PerspectiveCamera makeDefault fov={40} position={[0, 0, 10]} />

          <OrbitControls enablePan={false} minPolarAngle={Math.PI/2} maxPolarAngle={Math.PI/2}/>

          <Environment
            background
            //files={'./environment/venice_sunset_4k.hdr'}
            files={'./environment/dresden_moat_1k.hdr'}
            environmentIntensity={2}            
          />

          <TopPlane></TopPlane>
          
          <BubbleSphere
            ref={sphereRef}
          />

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

export default Hdri;
