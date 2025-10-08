import React, {forwardRef,Suspense} from 'react';
import Label from './Label';
import { useLoader } from '@react-three/fiber'
import { TextureLoader } from 'three/src/loaders/TextureLoader'
import { LinearSRGBColorSpace, SRGBColorSpace } from "three";

const Box = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const color = (props.color !== undefined) ? props.color : 'red';
  const size = (props.size !== undefined) ? props.size : [1,1,1];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;
  const textureType = (props.textureType !== undefined) ? props.textureType : 0;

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

  
  return (
    <>
      <Suspense fallback={<FallbackLoading/>}>
        <mesh ref={ref} visible={visible} position={position} scale={scale}>
          <boxGeometry args={size}/>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} map={colorMap} aoMap={aoMap} displacementMap={displacementMap} displacementScale={0.1} normalMap={normalMap} roughnessMap={roughnessMap} metalnessMap={armMap} depthWrite={true}/>
          {hasLabel &&
            <Label ref={labelRef} visible={visible} position={labelPosition} rTheta={labelRTheta} style={labelStyle} labelDiv={labelDiv}/>
          }
        </mesh>
      </Suspense>
    </>
  );
});

export default Box;
