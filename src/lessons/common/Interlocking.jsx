import React, { useRef, useEffect, forwardRef, useMemo } from "react";
import * as THREE from "three";
import { useLoader } from '@react-three/fiber'
import { TextureLoader } from 'three/src/loaders/TextureLoader'
import { RepeatWrapping } from "three";

const Interlocking = forwardRef((props, ref) => {

  const a = (props.a !== undefined) ? props.a : 1.5;
  const b = (props.b !== undefined) ? props.b : 1;
  const c = (props.c !== undefined) ? props.c : 1;
  const numWaves = (props.numWaves !== undefined) ? props.numWaves : 3;
  const amplitude = (props.amplitude !== undefined) ? props.amplitude : 0.2;
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];

  const color = (props.color !== undefined) ? props.color : '#99d6ff';
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const visible = (props.visible !== undefined) ? props.visible : true;
  const textureType = (props.textureType !== undefined) ? props.textureType : 0;

  // Ref to hold the geometry
  const geometryRef = useRef();  

  useEffect(() => {
    const shape = new THREE.Shape();

    // Start at (0, 0)
    shape.moveTo(0, 0);

    // Line to (a, 0)
    shape.lineTo(a, 0);

    // Line to (a, b)
    shape.lineTo(a, b);

    // Create sine wave path from (a, b) to (0, c)
    const wavePoints = 100; // Higher = smoother wave
    const wavelength = a / numWaves; // Ensures full sine waves

    for (let i = 0; i <= wavePoints; i++) {
      let t = i / wavePoints; // Normalized from 0 to 1
      let x = a * (1 - t); // Moves left from `a` to `0`
      let wavePhase = (x / wavelength) * (2 * Math.PI); // Ensures full sine waves
      let y = b + (c - b) * t + amplitude * Math.sin(wavePhase); // Perfect sine waves
      shape.lineTo(x, y);
    } 
    
    shape.lineTo(0, 0);

    const geometry = new THREE.ShapeGeometry(shape);
    geometryRef.current = geometry;

    // Clean up when the component is unmounted
    return () => {
      geometry.dispose(); // Clean up geometry when the component is unmounted
    };

  }, [a, b, c]);

  const brickTexture = useLoader(TextureLoader, 'textures/brickWall.jpg');  

  useEffect(() => {
    if (brickTexture) {
      brickTexture.wrapS = RepeatWrapping;
      brickTexture.wrapT = RepeatWrapping;
      brickTexture.repeat.set(1, 1);
    }
  }, [brickTexture]);

  const colorMap = useMemo(() => {
    return (textureType === 1) ? brickTexture : null;
  }, [textureType, brickTexture]);

  const transparent = (opacity < 1) ? true : null;

  return (
      <mesh ref={ref} geometry={geometryRef.current} position={position} rotation={rotation} visible={visible} >
        {textureType === 0 &&
          <meshBasicMaterial color={color} opacity={opacity} transparent={transparent} side={THREE.DoubleSide} ></meshBasicMaterial>
        }
        {textureType === 1 &&
          <meshStandardMaterial opacity={opacity} transparent={transparent} side={THREE.DoubleSide} map={colorMap}></meshStandardMaterial>
        }
      </mesh>

  );
});

export default Interlocking;
