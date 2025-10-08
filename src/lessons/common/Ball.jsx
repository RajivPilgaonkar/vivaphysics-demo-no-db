import React, { forwardRef, useEffect, useMemo } from 'react';
import Label from './Label';
import { useLoader } from '@react-three/fiber'
import { TextureLoader } from 'three/src/loaders/TextureLoader'
import { RepeatWrapping } from "three";

const Ball = forwardRef((props,ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const color = (props.color !== undefined) ? props.color : 'red';
  const radius = (props.radius !== undefined) ? props.radius : 1;
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;
  const heightSegments = (props.heightSegments !== undefined) ? props.heightSegments : 16;
  const phiStart = (props.phiStart !== undefined) ? props.phiStart : 0;
  const phiLength = (props.phiLength !== undefined) ? props.phiLength : 2*Math.PI;
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const textureType = (props.textureType !== undefined) ? props.textureType : 0;

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : [0,0,0];
  let labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  if (labelStyle === undefined) {
    labelStyle = {background: 'none'}
  }

  const transparent = (opacity < 1) ? true : null;

  const ballTexture = useLoader(TextureLoader, 'textures/rock.jpg');  

  useEffect(() => {
    if (ballTexture) {
      ballTexture.wrapS = RepeatWrapping;
      ballTexture.wrapT = RepeatWrapping;
      ballTexture.repeat.set(1, 1);
    }
  }, [ballTexture]);

  const colorMap = useMemo(() => {
    return (textureType === 1) ? ballTexture : null;
  }, [textureType, ballTexture]);

  return (
    <>
      <mesh ref={ref} visible={visible} position={position} scale={scale} rotation={rotation}>
        <sphereGeometry args={[radius,16,heightSegments,phiStart,phiLength]}/>
        {textureType === 0 &&
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        }
        {textureType === 1 &&
          <meshStandardMaterial opacity={opacity} transparent={transparent} map={colorMap} />
        }
        {hasLabel &&
          <Label visible={visible} ref={labelRef} position={labelPosition} rTheta={labelRTheta} style={labelStyle} labelDiv={labelDiv}/>
        }
      </mesh>
    </>
  );
});

export default Ball;
