import React, { forwardRef } from 'react';
import Label from './Label';

const Cone = forwardRef((props, ref) => {
  const position = (props.position !== undefined) ? props.position : [0, 0, 0];
  const color = (props.color !== undefined) ? props.color : 'green';
  const radius = (props.radius !== undefined) ? props.radius : 2; // Main radius of the ring  
  const height = (props.height !== undefined) ? props.height : 5; // Main radius of the ring  
  const radialSegments = (props.radialSegments !== undefined) ? props.radialSegments : 32; // Main radius of the ring  
  const heightSegments = (props.heightSegments !== undefined) ? props.heightSegments : 1; // Main radius of the ring  
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0]; // Main radius of the ring  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  const visible = (props.visible  !== undefined) ? props.visible : true;
  const fromTheta = (props.fromTheta !== undefined) ? props.fromTheta : 0;
  const toTheta = (props.toTheta !== undefined) ? props.toTheta : 360;
  const onClick = (props.onClick !== undefined) ? props.onClick : null;
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : undefined;
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const rTheta = (hasLabel) ? [labelRTheta[0],labelRTheta[1],0] : {};

  const transparent = (opacity < 1) ? true : null;

  return (
    <group ref={ref} position={position} visible={visible} rotation={rotation} onClick={onClick}>
      <mesh position={[0, height/2, 0]}>
        <coneGeometry 
          args={[
            radius, 
            height, 
            radialSegments,
            heightSegments, 
            false,
            fromTheta * Math.PI/180,
            (toTheta - fromTheta) * Math.PI / 180
          ]} 
        />      
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} />
      </mesh>

      {hasLabel && 
        <Label
          visible={visible}
          ref={labelRef}
          position={labelPosition}
          rTheta={rTheta}
          style={labelStyle}
          labelDiv={labelDiv}
        />
      }
    </group>    
  );
});

export default Cone;
