import React, {Suspense} from 'react';
import Label from './Label';
import { useLoader } from '@react-three/fiber'
import { TextureLoader } from 'three/src/loaders/TextureLoader'

function Building (props) {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const color = (props.color !== undefined) ? props.color : 'red';
  const radius = (props.radius !== undefined) ? props.radius : 2;
  const scale = (props.scale !== undefined) ? props.scale : [1,1,1];
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const size = (props.size !== undefined) ? props.size : [5,8,5];

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : [radius+0.3,90,0.2];
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const colorMap = useLoader(TextureLoader, 'textures/rock_pitted_mossy_diff_1k.jpg')
  const aoMap = useLoader(TextureLoader, './textures/rock_tile_floor_ao_1k.jpg')
  const displacementMap = useLoader(TextureLoader, './textures/rock_pitted_mossy_disp_1k.jpg');
  const normalMap = useLoader(TextureLoader, './textures/rock_pitted_mossy_nor_gl_1k.jpg');

  const transparent = (opacity < 1) ? true : null;

  /*=====================================================================*/
  const FallbackLoading = () => {
    return (
      <>
        <mesh visible={visible} position={position} scale={scale}>
          <sphereGeometry args={[radius,16]}/>
          <meshStandardMaterial color={color}/>
        </mesh>

      </>
    )
  }

  /*=====================================================================*/
  return (
    <>
      <Suspense fallback={<FallbackLoading/>}>
        <mesh visible={visible} position={position} scale={scale}>
          <boxGeometry args={size}/>
          <meshStandardMaterial opacity={opacity} transparent={transparent} map={colorMap} aoMap={aoMap} displacementMap={displacementMap} displacementScale={0.1} normalMap={normalMap}/>
          {hasLabel &&
            <Label visible={visible} position={labelPosition} rTheta={labelRTheta} style={labelStyle} labelDiv={labelDiv}/>
          }
        </mesh>
      </Suspense>
    </>
  );
};

export default Building;
