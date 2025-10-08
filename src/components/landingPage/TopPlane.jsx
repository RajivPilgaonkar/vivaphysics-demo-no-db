import React, { useRef } from 'react';
import * as THREE from 'three';
import { useThree, useFrame, extend } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import portalVertexShader from '../../shaders/topPlane/vertex.glsl';
import portalFragmentShader from '../../shaders/topPlane/fragment.glsl';

const PortalMaterial = shaderMaterial(
  {
      uTime: 0,
      uColorStart: new THREE.Color('#ffffff'),
      uColorEnd: new THREE.Color('#000000'),
      uPlaneHeight: 1.0,
      uElevation: 0.0
  },
  portalVertexShader,
  portalFragmentShader
)

extend({PortalMaterial: PortalMaterial})

function TopPlane () {

  const portalMaterialRef = useRef();
  const planeRef = useRef();

  const { camera, viewport } = useThree();

  // Calculate the position and scale based on the viewport size
  const topPosition = camera.position.y + viewport.height / 2;
  const planeWidth = viewport.width + 2;  
  const planeHeight = 1.0;

  useFrame((state, delta) => {
    portalMaterialRef.current.uTime += delta;
    portalMaterialRef.current.uElevation = topPosition - planeHeight/2;

    // Make the plane face the camera
    planeRef.current.quaternion.copy(camera.quaternion);

  })
      
  //**********************************************************/
  const renderContent = () => {

    return (
      <mesh ref={planeRef} position={[0,topPosition-planeHeight/2+0.1,0]}>
        <planeGeometry  args={[planeWidth,planeHeight,32,32]}></planeGeometry>
        <portalMaterial ref={portalMaterialRef} transparent={true}></portalMaterial>
      </mesh>
    )

  }

  return (
    <>
      {renderContent()}
    </>
  )

}

export default TopPlane;
