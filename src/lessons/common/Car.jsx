import React, {forwardRef} from 'react';
import { Box, RoundedBox } from '@react-three/drei';
import Label from './Label';

const Car = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const color = (props.color !== undefined) ? props.color : '#0099ff';
  const size = (props.size !== undefined) ? props.size : [4,1,2];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const wheelRadius = (props.wheelRadius !== undefined) ? props.wheelRadius : (0.3/4)*size[0];
  const wheelThickness = (props.wheelThickness !== undefined) ? props.wheelThickness : 0.05;
  const wheelColor = (props.wheelColor !== undefined) ? props.wheelColor : '#0047b3';
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];  

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : undefined;
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const rTheta = (hasLabel) ? [labelRTheta[0],labelRTheta[1],0] : {};
  
  const transparent = (opacity < 1) ? true : null;

  const sizeTop = [size[0]*0.65, size[1]*0.9, size[2]*3/4];

  return (
    <>
      <group ref={ref} visible={visible} position={position} scale={scale} rotation={rotation}>

        {/* Lower Car Body */}
        <RoundedBox args={[size[0], size[1], size[2]]} radius={0.2} smoothness={4} position={[0, 0, 0]}>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} /*depthWrite={false}*//>
        </RoundedBox>

        {/* Upper Car Body */}
        <RoundedBox args={[sizeTop[0], sizeTop[1], sizeTop[2]]} radius={0.15} smoothness={4} position={[0, size[1]/2 + sizeTop[1]/2, 0]}>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} /*depthWrite={false}*//>
          {hasLabel &&
            <Label visible={visible} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} />
          }
        </RoundedBox>

        {/* Front Window */}
        <RoundedBox args={[sizeTop[2]*0.7, sizeTop[1]*0.7, 0.1]} radius={0.15} position={[sizeTop[0]/2-0.04, size[1]/2 + sizeTop[1]/2, 0]} rotation-y={Math.PI/2}>
          <meshStandardMaterial color="lightblue" opacity={opacity} transparent={transparent} /*depthWrite={false}*//>
        </RoundedBox>

        {/* Left Window */}
        <RoundedBox args={[sizeTop[2]*0.7, sizeTop[1]*0.7, 0.1]} radius={0.15} position={[-sizeTop[0]/2+0.04, size[1]/2 + sizeTop[1]/2, 0]} rotation-y={Math.PI/2}>
          <meshStandardMaterial color="lightblue" opacity={opacity} transparent={transparent} /*depthWrite={false}*//>
        </RoundedBox>

        {/* Car wheels */}
        <mesh position={[-size[0]/4,-size[1]/2,-size[2]/2]} rotation-x={Math.PI / 2} radius={0.3}>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelThickness, 32]} />
          <meshStandardMaterial color={wheelColor} opacity={opacity} transparent={transparent} /*depthWrite={false}*//>
        </mesh>        
        <mesh position={[size[0]/4,-size[1]/2,-size[2]/2]} rotation-x={Math.PI / 2} radius={0.3}>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelThickness, 32]} />
          <meshStandardMaterial color={wheelColor} opacity={opacity} transparent={transparent} /*depthWrite={false}*//>
        </mesh>        
        <mesh position={[-size[0]/4,-size[1]/2,size[2]/2]} rotation-x={Math.PI / 2} radius={0.3}>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelThickness, 32]} />
          <meshStandardMaterial color={wheelColor} opacity={opacity} transparent={transparent} /*depthWrite={false}*//>
        </mesh>        
        <mesh position={[size[0]/4,-size[1]/2,size[2]/2]} rotation-x={Math.PI / 2} radius={0.3}>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelThickness, 32]} />
          <meshStandardMaterial color={wheelColor} opacity={opacity} transparent={transparent} /*depthWrite={false}*//>
        </mesh>        

      </group>
    </>
  );
});

/*

*/

export default Car;
