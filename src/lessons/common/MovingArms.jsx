import React, { forwardRef, useRef, useImperativeHandle  } from 'react';
import { SphereGeometry } from 'three';

const MovingArms = forwardRef((props,ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const color = (props.color !== undefined) ? props.color : '#cc8800';
  const dumbellColor = (props.color !== undefined) ? props.color : '#b8b894';
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;

  const transparent = (opacity < 1) ? true : null;

  const leg = () => {
    const height = 2;
    const radius = 0.3;
    return (
      <>
        <mesh position={[-0.5,height/2,0]}>
          <cylinderGeometry args={[radius,radius,height,32]} />
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
        </mesh>
        <mesh position={[0.5,height/2,0]}>
          <cylinderGeometry args={[radius,radius,height,32]} />
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
        </mesh>
      </>
    )
  }

  const body = () => {
    const height = 2.5;
    const width = 1.8;
    return (
      <>
        <mesh position={[0,2+height/2,0]}>
          <boxGeometry args={[width,height,1]} />
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
        </mesh>
      </>
    )
  }

  const neck = () => {
    const height = 0.3;
    const radius = 0.3;
    return (
      <>
        <mesh position={[0,2+2.5+height/2,0]}>
          <cylinderGeometry args={[radius,radius,height,32]} />
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
        </mesh>
      </>
    )
  }

  const head = () => {
    const radius = 0.7;
    return (
      <>
        <mesh position={[0,2+2.5+0.3+radius,0]}>
          <sphereGeometry args={[radius,16]}/>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
        </mesh>
      </>
    )
  }

  const arms = () => {
    const length = 2;
    const radius = 0.2;
    return (
      <>
        <group position={[0.9, 2+2.5-0.3, 0]} rotation={[0,0,Math.PI/2-Math.PI/6]}>
          <mesh position={[0,-0.9,0]}>
            <cylinderGeometry args={[radius, radius, length, 32]} />
            <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
          </mesh>
          <mesh position={[0,-1.8-0.1,0]}>
            <sphereGeometry args={[radius,16]}/>
            <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
          </mesh>
          {dumbell({position: [0,-1.8-0.1,0]})}
        </group>

        <group position={[-0.9, 2+2.5-0.3, 0]} rotation={[0,0,Math.PI/2+Math.PI/6]}>
          <mesh position={[0, 0.9, 0]} >
            <cylinderGeometry args={[radius, radius, length, 32]} />
            <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
          </mesh>      
          <mesh position={[0,1.8+0.1,0]}>
            <sphereGeometry args={[radius,16]}/>
            <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
          </mesh>
          {dumbell({position: [0,1.8+0.1,0]})}
        </group>

      </>
    )
  }

  const dumbell = (obj) => {
    const radius = 0.1;
    const length = 0.8;
    const position = obj.position;
    return (
      <>
        <group position={[position[0],position[1],position[2]]} rotation={[0,0,Math.PI/2]}>
          <mesh position={[0,0,0]}>
            <cylinderGeometry args={[radius, radius, length, 32]} />
            <meshStandardMaterial color={dumbellColor} opacity={opacity} transparent={transparent} />
          </mesh>
          <mesh position={[0,length/2,0]}>
            <cylinderGeometry args={[5*radius, 5*radius, 0.1, 32]} />
            <meshStandardMaterial color={dumbellColor} opacity={opacity} transparent={transparent} />
          </mesh>
          <mesh position={[0,-length/2,0]}>
            <cylinderGeometry args={[5*radius, 5*radius, 0.1, 32]} />
            <meshStandardMaterial color={dumbellColor} opacity={opacity} transparent={transparent} />
          </mesh>
        </group>
      </>
    )
  }


  return (
    <>
      <group ref={ref} visible={visible} scale={scale} position={position}>
        {leg()}
        {body()}
        {neck()}
        {head()}
        {arms()}
      </group>
    </>
  );
});

export default MovingArms;
