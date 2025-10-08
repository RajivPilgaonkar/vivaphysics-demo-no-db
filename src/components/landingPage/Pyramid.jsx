import React, { useState } from 'react';
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three';
//import { useLoader } from '@react-three/fiber'
//import { TextureLoader } from 'three/src/loaders/TextureLoader'

function Pyramid(props) {

  const [pyramidHovered, setPyramidHovered] = useState(false);    

  //const colorMap = useLoader(TextureLoader, './textures/istockphoto-1198071641-1024x1024.jpg')
  //const aoMap = useLoader(TextureLoader, './textures/rock_tile_floor_ao_1k.jpg')
  //const displacementMap = useLoader(TextureLoader, './textures/rock_tile_floor_disp_1k.jpg');
  //const normalMap = useLoader(TextureLoader, './textures/rock_tile_floor_nor_gl_1k.jpg');

  const geometry = new THREE.BufferGeometry();

  // Define vertices
  const vertices = new Float32Array([
    // Top vertex
    0, 1, 0,
    // Base vertices
    -1, -1, 1,
    1, -1, 1,
    1, -1, -1,
    -1, -1, -1,
  ]);

  // Define indices for faces
  const indices = new Uint16Array([
    0, 1, 2, // Front face
    0, 2, 3, // Right face
    0, 3, 4, // Back face
    0, 4, 1, // Left face
    1, 2, 3, // Bottom face 1
    1, 3, 4, // Bottom face 2
  ]);

  geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.computeVertexNormals();

  /*=== Animation in every frame ===*/
  useFrame ((state,delta) => {

    if (props.objRef.current) {
      const speed = pyramidHovered ? 10 : 1;
      props.objRef.current.rotation.y += (delta/4) * speed;
    }

  },[]);

  
  return (
    <mesh geometry={geometry} ref={props.objRef} position={[6, 0, 0]} rotation={[0.5,0.5,0]}
      onPointerOver={() => setPyramidHovered(true)}
      onPointerOut={() => setPyramidHovered(false)}
    >
      <meshStandardMaterial color="#bb99ff" /*map={colorMap}*/ />
    </mesh>
  );

}  

export default Pyramid;
