import React, { forwardRef, useRef } from 'react';
import { SphereGeometry } from 'three';

const Trees = forwardRef((props,ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const color = (props.color !== undefined) ? props.color : '#cc8800';
  const radius = (props.radius !== undefined) ? props.radius : 0.05;
  const height = (props.height !== undefined) ? props.height : 2;
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const numTrees = (props.numTrees !== undefined) ? props.numTrees : 1;
  const treeGap = (props.treeGap !== undefined) ? props.treeGap : 1;

  const transparent = (opacity < 1) ? true : null;

  const treeRow = () => {
    const arr = [...Array(numTrees).keys()];
    return arr.map((e,idx) => {
      return (
        <group key={idx}>
          <mesh position={[5+idx*treeGap,position[1],position[2]]}>
            <cylinderGeometry args={[radius,radius,height,32]} />
            <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
          </mesh>
          <mesh position={[5+idx*treeGap,position[1]+height/2,position[2]]}>
            <sphereGeometry args={[1, 32, 32]}/>
            <meshStandardMaterial color={"green"} opacity={opacity} transparent={transparent} />
          </mesh>
        </group>
      )
    })
  }

/*
      <mesh >
      <cylinderGeometry args={[radius,radius,height,32]} position={[-5,0,0]}/>
      <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
    </mesh>

</group>

*/  
  return (
    <>
      <group ref={ref} visible={visible} scale={scale} position={position}>
        {treeRow()}
      </group>
    </>
  );
});

export default Trees;
