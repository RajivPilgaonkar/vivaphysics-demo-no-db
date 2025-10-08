import React, {forwardRef} from 'react';

const BoxFloor = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,-3,0];
  const color = (props.color !== undefined) ? props.color : 'green';
  const size = (props.size !== undefined) ? props.size : [25,0.5,6];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;

  const onClick = (props.onClick !== undefined) ? props.onClick : null;

  const transparent = (opacity < 1) ? true : null;

  return (
    <>
      <mesh ref={ref} visible={visible} position={position} scale={scale} onClick={onClick}>
        <boxGeometry args={size}/>
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
      </mesh>
    </>
  );
});

export default BoxFloor;
