import React, { useEffect, useState} from 'react';
import { useFrame } from "@react-three/fiber";
import * as THREE from 'three';

function CameraSetup ({cameraRef, frontCameraPosition, topCameraPosition, orbitControlRef}) {

  const [cameraPosition, setCameraPosition] = useState(1);
  const [movingCamera, setMovingCamera] = useState(false);

  useFrame (() => {
    if (movingCamera && cameraRef.current) {
      if (cameraPosition === 1 && Math.abs(cameraRef.current.position.y-topCameraPosition[1]) > 0.1) {
        cameraRef.current.position.lerp(new THREE.Vector3(topCameraPosition[0],topCameraPosition[1],topCameraPosition[2]), 0.01);
      } else if (cameraPosition === 2 && Math.abs(cameraRef.current.position.y-topCameraPosition[1]) <= 0.1) {
        cameraRef.current.position.lerp(new THREE.Vector3(frontCameraPosition[0],frontCameraPosition[1],frontCameraPosition[2]), 0.01);
      } else if (cameraPosition === 2 && Math.abs(cameraRef.current.position.y-frontCameraPosition[1]) > 0.1) {
        cameraRef.current.position.lerp(new THREE.Vector3(frontCameraPosition[0],frontCameraPosition[1],frontCameraPosition[2]), 0.01);
      } else if (cameraPosition === 1 && Math.abs(cameraRef.current.position.y-frontCameraPosition[1]) <= 0.1) {
        cameraRef.current.position.lerp(new THREE.Vector3(topCameraPosition[0],topCameraPosition[1],topCameraPosition[2]), 0.01);
      }  
      if (cameraPosition === 1 && Math.abs(cameraRef.current.position.y-topCameraPosition[1]) <= 0.1) {
        setMovingCamera(false);
      } else if (cameraPosition === 2 && Math.abs(cameraRef.current.position.y-frontCameraPosition[1]) <= 0.1) {
        setMovingCamera(false);
      }
    }
  })

  //**********************************************************/
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.shiftKey && (event.key === 'T')) {
        moveCamera();
      }
      if (event.shiftKey && (event.key === 'R')) {
        orbitControlRef.current.enableRotate = !orbitControlRef.current.enableRotate;
        orbitControlRef.current.enableZoom = !orbitControlRef.current.enableZoom;
        orbitControlRef.current.enablePan = !orbitControlRef.current.enablePan;
      }
      if (event.shiftKey && (event.key === 'F')) {
        cameraRef.current.position.x = frontCameraPosition[0]; 
        cameraRef.current.position.y = frontCameraPosition[1]; 
        cameraRef.current.position.z = frontCameraPosition[2];
      }
    };
  
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  //**********************************************************/
  useEffect (() => {
    if (cameraRef.current) {
      if (cameraPosition === 1 && Math.abs(cameraRef.current.position.y-topCameraPosition[1]) <= 0.1) {
        setCameraPosition(2);
      } else if (cameraPosition === 2 && Math.abs(cameraRef.current.position.y-frontCameraPosition[1]) <= 0.1) {
        setCameraPosition(1);
      }
    }
  },[movingCamera])
  
  //**********************************************************/
  const moveCamera = () => {
    setMovingCamera(true);
  }

  //**********************************************************/
  const renderContent = () => {
    return null;
  }

  return (
    <>
      {renderContent()}
    </>
  )

}


export default CameraSetup;
