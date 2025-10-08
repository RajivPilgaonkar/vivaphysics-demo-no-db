import React, {forwardRef} from 'react'
import * as THREE from 'three'

const HemisphericalBowl = forwardRef((props,ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const color = (props.color !== undefined) ? props.color : "lightblue";
  const visible = (props.visible !== undefined) ? props.visible : true;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const radius = (props.radius !== undefined) ? props.radius : 5;  

  const transparent = (opacity < 1) ? true : null;

  return (
    <>
        <group
          ref={ref}
          position={position}
          rotation={rotation} 
          scale={scale}
          visible={visible}
        >
          {/* Hemispherical Bowl */}
          <mesh rotation={[0, 0, Math.PI]}>
            <sphereGeometry args={[radius, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={color} side={THREE.DoubleSide} opacity={opacity} transparent={transparent} depthWrite={false}/>          
          </mesh>
        </group>
    </>            
  )
})

export default HemisphericalBowl
