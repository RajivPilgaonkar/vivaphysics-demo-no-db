import React, { forwardRef, useRef } from 'react';
import * as THREE from 'three';

const HotAirBalloon = forwardRef((props,ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const color = (props.color !== undefined) ? props.color : '#ff8000';
  const radius = (props.radius !== undefined) ? props.radius : 0.05;
  const height = (props.height !== undefined) ? props.height : 2;
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;

  const ropeVertices1 = [
    new THREE.Vector3(-0.4, 0.75, -0.4),
    new THREE.Vector3(0, 3, 0),
  ];
  const ropeVertices2 = [
    new THREE.Vector3(0.4, 0.75, -0.4),
    new THREE.Vector3(0, 3, 0),
  ];
  const ropeVertices3 = [
    new THREE.Vector3(-0.4, 0.75, 0.4),
    new THREE.Vector3(0, 3, 0),
  ];
  const ropeVertices4 = [
    new THREE.Vector3(0.4, 0.75, 0.4),
    new THREE.Vector3(0, 3, 0),
  ];

  const transparent = (opacity < 1) ? true : null;

  return (
    <>
      <group ref={ref} visible={visible} scale={scale} position={position}>

        <mesh>
          {/* Balloon */}
          <mesh position={[0, 3, 0]}>
            <sphereGeometry args={[1.5, 32, 32]} />
            <meshStandardMaterial color="orange" />
          </mesh>

          {/* Basket */}
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[0.8, 0.5, 0.8]} />
            <meshStandardMaterial color="brown" />
          </mesh>

          <line>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                array={new Float32Array(ropeVertices1.flatMap((v) => v.toArray()))}
                count={ropeVertices1.length}
                itemSize={3}
              />
            </bufferGeometry>
            <lineBasicMaterial color="gray" />
          </line>          

          <line>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                array={new Float32Array(ropeVertices2.flatMap((v) => v.toArray()))}
                count={ropeVertices2.length}
                itemSize={3}
              />
            </bufferGeometry>
            <lineBasicMaterial color="gray" />
          </line>          

          <line>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                array={new Float32Array(ropeVertices3.flatMap((v) => v.toArray()))}
                count={ropeVertices3.length}
                itemSize={3}
              />
            </bufferGeometry>
            <lineBasicMaterial color="gray" />
          </line>          

          <line>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                array={new Float32Array(ropeVertices4.flatMap((v) => v.toArray()))}
                count={ropeVertices4.length}
                itemSize={3}
              />
            </bufferGeometry>
            <lineBasicMaterial color="gray" />
          </line>          

        </mesh>

      </group>
    </>
  );
});


export default HotAirBalloon;
