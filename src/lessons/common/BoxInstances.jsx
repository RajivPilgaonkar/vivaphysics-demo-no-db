import React, {forwardRef,Suspense,useEffect,useRef} from 'react';
import Label from './Label';
import { useLoader } from '@react-three/fiber'
import { TextureLoader } from 'three/src/loaders/TextureLoader'
import { Instances, Instance } from '@react-three/drei';
import { LinearSRGBColorSpace, SRGBColorSpace } from "three";
import * as THREE from 'three';

const BoxInstances = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const color = (props.color !== undefined) ? props.color : 'red';
  const colorGap = (props.colorGap !== undefined) ? props.colorGap : '#ff8080';
  const size = (props.size !== undefined) ? props.size : [1,1,1];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;
  const textureType = (props.textureType !== undefined) ? props.textureType : 0;
  const numSlices = (props.numSlices !== undefined) ? props.numSlices : 5;
  const shrinkFactor = (props.shrinkFactor !== undefined) ? props.shrinkFactor : 0.95;

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : [0,0,0];
  let labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  if (labelStyle === undefined) {
    labelStyle = {background: 'none'}
  }

  const transparent = (opacity < 1) ? true : null;

  let colorMap = null;
  let aoMap = null;
  let displacementMap = null;
  let normalMap = null;
  let armMap = null;
  let roughnessMap = null;

  if (textureType === 1) {
    colorMap = useLoader(TextureLoader, 'textures/japanese_stone_wall_diff_1k.jpg')
    aoMap = useLoader(TextureLoader, './textures/japanese_stone_wall_ao_1k.jpg')
    displacementMap = useLoader(TextureLoader, './textures/japanese_stone_wall_disp_1k.jpg');
    normalMap = useLoader(TextureLoader, './textures/japanese_stone_wall_nor_gl_1k.jpg');
    armMap = useLoader(TextureLoader, './textures/japanese_stone_wall_arm_1k.jpg');
    roughnessMap = useLoader(TextureLoader, 'textures/japanese_stone_wall_rough_1k.jpg');

    colorMap.colorSpace = SRGBColorSpace; 
    normalMap.colorSpace = LinearSRGBColorSpace; 
  }

  const boxGeometry = new THREE.BoxGeometry(1,1,1);
  const material = new THREE.MeshStandardMaterial({
    color: color, opacity: opacity, transparent: transparent
  });

  /*=====================================================================*/
  const FallbackLoading = () => {
    return (
      <>
        <mesh ref={ref} visible={visible} position={position} scale={scale}>
          <boxGeometry args={size}/>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
          {hasLabel &&
            <Label ref={labelRef} visible={visible} position={labelPosition} rTheta={labelRTheta} style={labelStyle} labelDiv={labelDiv}/>
          }
        </mesh>
      </>
    )
  }

  const dx = size[0]/numSlices;
  const gap = 0.0;
  const step = dx + gap;  

  return (
    <>
      <Suspense fallback={<FallbackLoading/>}>
        <Instances ref={ref} limit={20} geometry={boxGeometry} material={material}>
          {[...Array(numSlices)].map((_,i) => {
            return(
            <Instance              
              key={i}
              position={[position[0]+ i * step - (numSlices * step) / 2 + step / 2,position[1],position[2]+0.02]}
              scale={[dx*shrinkFactor,size[1],size[2]]}
            ></Instance>
            )
          })}
          <mesh visible={visible} position={position} /*scale={[0.95*size[0],0.95*size[1],0.95*size[2]]}*/ >
            <boxGeometry args={[size[0],size[1]*0.95,size[2]*0.95]} />
            <meshStandardMaterial color={colorGap} opacity={opacity} transparent={transparent}/>
            {hasLabel &&
              <Label ref={labelRef} visible={visible} position={labelPosition} rTheta={labelRTheta} style={labelStyle} labelDiv={labelDiv}/>
            }
          </mesh>
        </Instances>
      </Suspense>
    </>
  );
});

export default BoxInstances;
