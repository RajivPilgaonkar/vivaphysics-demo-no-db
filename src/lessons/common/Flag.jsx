import React, { forwardRef, useRef } from 'react';
import { extend, useFrame } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import flagVertexShader from '../../shaders/flag/vertex.glsl';
import flagFragmentShader from '../../shaders/flag/fragment.glsl';

const FlagMaterial = shaderMaterial(
  {
      uTime: 0,
  },
  flagVertexShader,
  flagFragmentShader
)

extend({FlagMaterial: FlagMaterial})

const Flag = forwardRef((props,ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const color = (props.color !== undefined) ? props.color : '#ff8000';
  const radius = (props.radius !== undefined) ? props.radius : 0.05;
  const height = (props.height !== undefined) ? props.height : 2;
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const flagWidth = (props.flagWidth !== undefined) ? props.flagWidth : 0.4;
  const flagHeight = (props.flagHeight !== undefined) ? props.flagHeight : 0.2;

  const transparent = (opacity < 1) ? true : null;

  const flagMaterialRef = useRef();

  useFrame((state, delta) => {
    //flagMaterialRef.current.uTime += delta;
    flagMaterialRef.current.uniforms.uTime.value += delta;
  })

  return (
    <>
      <group ref={ref} visible={visible} scale={scale}>
        <mesh position={position}>
          <cylinderGeometry args={[radius,radius,height,32]}/>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        </mesh>
        <mesh position={[position[0]+flagWidth/2,position[1]+height/2-flagHeight/2,position[2]]}>
          <planeGeometry  args={[flagWidth,flagHeight,16,16]}></planeGeometry>
          <flagMaterial ref={flagMaterialRef} transparent={true}></flagMaterial>
        </mesh>
      </group>
    </>
  );
});

export default Flag;
