import React, {forwardRef} from 'react';

const OpenCart = forwardRef((props,ref) => {

  const position = (props.position !== undefined) ? props.position : [0,-1.7,0];
  const color = (props.color !== undefined) ? props.color : '#ffc266';
  const size = (props.size !== undefined) ? props.size : [6,0.3,1];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const height = (props.height !== undefined) ? props.height : 3;
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const wheelRadius = (props.wheelRadius !== undefined) ? props.wheelRadius : 0.3;
  const wheelThickness = (props.wheelThickness !== undefined) ? props.wheelThickness : 0.05;
  const wheelColor = (props.wheelColor !== undefined) ? props.wheelColor : '#0047b3';

  const onClick = (props.onClick !== undefined) ? props.onClick : null;

  const transparent = (opacity < 1) ? true : null;

  return (
    <>
      <group ref={ref} visible={visible} position={position} scale={scale} rotation={rotation} onClick={onClick}>
        <mesh >
          <boxGeometry position={[0,0,0]} args={size}/>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        </mesh>
        <mesh position={[-size[0]/2 + size[1]/2,(height+size[1])/2,0]}>
          <boxGeometry args={[size[1],height,size[2]]}/>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        </mesh>
        <mesh position={[0,height+size[1],0]}>
          <boxGeometry  args={size}/>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        </mesh>
        <mesh position={[size[0]/2 - size[1]/2,(height+size[1])/2,0]}>
          <boxGeometry args={[size[1],height,size[2]]}/>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        </mesh>
        <mesh position={[-size[0] / 2, -size[1] / 2, size[2] / 2]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelThickness, 32]} />
          <meshStandardMaterial color={wheelColor} opacity={opacity} transparent={transparent} />
        </mesh>        
        <mesh position={[-size[0] / 2, -size[1] / 2, -size[2] / 2]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelThickness, 32]} />
          <meshStandardMaterial color={wheelColor} opacity={opacity} transparent={transparent} />
        </mesh>        
        <mesh position={[size[0] / 2, -size[1] / 2, size[2] / 2]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelThickness, 32]} />
          <meshStandardMaterial color={wheelColor} opacity={opacity} transparent={transparent} />
        </mesh>        
        <mesh position={[size[0] / 2, -size[1] / 2, -size[2] / 2]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[wheelRadius, wheelRadius, wheelThickness, 32]} />
          <meshStandardMaterial color={wheelColor} opacity={opacity} transparent={transparent} />
        </mesh>        
      </group>
    </>
  );
});

export default OpenCart;
