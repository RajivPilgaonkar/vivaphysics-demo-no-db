import React, {forwardRef,Suspense,useEffect,useMemo } from 'react';
import { useLoader } from '@react-three/fiber'
import { TextureLoader } from 'three/src/loaders/TextureLoader'
import { RepeatWrapping } from "three";


const BoxFloor = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,-3,0];
  const color = (props.color !== undefined) ? props.color : 'green';
  const size = (props.size !== undefined) ? props.size : [25,0.5,6];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const rotationX = (props.rotationX !== undefined) ? props.rotationX : 0;
  const rotationY = (props.rotationY !== undefined) ? props.rotationY : 0;
  const rotationZ = (props.rotationZ !== undefined) ? props.rotationZ : 0;
  const textureType = (props.textureType !== undefined) ? props.textureType : 0;

  const onClick = (props.onClick !== undefined) ? props.onClick : null;

  const transparent = (opacity < 1) ? true : null;  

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


  return (
    <>
      <mesh ref={ref} visible={visible} position={position} scale={scale} rotation-x={rotationX*Math.PI/180} rotation-y={rotationY*Math.PI/180} rotation-z={rotationZ*Math.PI/180} onClick={onClick}>
        <boxGeometry args={size}/>
        {textureType === 0 &&
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
        }
        {textureType === 1 &&
          <meshStandardMaterial opacity={opacity} transparent={transparent} map={colorMap} />
        }
      </mesh>
    </>
  );
});

export default BoxFloor;
