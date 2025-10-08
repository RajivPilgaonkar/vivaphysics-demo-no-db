import React, { forwardRef, useState, useEffect } from 'react';
import * as THREE from 'three';

const DiscWithGroove = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const color = (props.color !== undefined) ? props.color : "#94b8b8";
  const visible = (props.visible !== undefined) ? props.visible : true;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const discRadius = (props.discRadius !== undefined) ? props.discRadius : 3;  
  const discHeight = (props.discHeight !== undefined) ? props.discHeight : 0.6;  
  const grooveDepth = (props.grooveDepth !== undefined) ? props.grooveDepth : 0.3;  
  const grooveGap = (props.grooveGap !== undefined) ? props.grooveGap : 0.6;  

  const transparent = (opacity < 1) ? true : null;

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale} visible={visible}>

      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[discRadius+0.3, discRadius+0.3, discHeight, 64]} />
        <meshStandardMaterial color={'#ffbf80'} transparent={transparent} opacity={opacity} side={THREE.DoubleSide} depthWrite={false}/>
      </mesh>

      {/* Left half disc (top layer) */}
      <mesh position={[grooveGap/2, discHeight/2 + grooveDepth/2, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[discRadius, discRadius, grooveDepth, 64, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} side={THREE.DoubleSide} /*depthWrite={false}*/ />
      </mesh>

      {/* Right half disc (top layer) */}
      <mesh position={[-grooveGap/2, discHeight/2 + grooveDepth/2, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[discRadius, discRadius, grooveDepth, 64, 1, false, Math.PI, Math.PI]} />
        <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} side={THREE.DoubleSide} depthWrite={false}/>
      </mesh>

      {/* Filler on one side of groove (along diameter) */}
      <mesh position={[grooveGap/2, discHeight/2 + grooveDepth/2, 0]}>
        <boxGeometry args={[0.01, grooveDepth, 2 * discRadius]} />
        <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} side={THREE.DoubleSide} /*depthWrite={false}*//>
      </mesh>

      {/* Filler on one side of groove (along diameter) */}
      <mesh position={[-grooveGap/2, discHeight/2 + grooveDepth/2, 0]}>
        <boxGeometry args={[0.01, grooveDepth, 2 * discRadius]} />
        <meshStandardMaterial color={color} transparent={transparent} opacity={opacity} side={THREE.DoubleSide} /*depthWrite={false}*//>
      </mesh>

    </group>    
  );
});

export default DiscWithGroove;
