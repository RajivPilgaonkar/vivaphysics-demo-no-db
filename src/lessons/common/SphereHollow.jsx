import React, { forwardRef } from 'react';
import Label from './Label';
import * as THREE from 'three';

const SphereHollow = forwardRef((props, ref) => {
  const position = (props.position !== undefined) ? props.position : [0, -3, 0];
  const color = (props.color !== undefined) ? props.color : 'green';
  const radius = (props.radius !== undefined) ? props.radius : 1; // Main radius of the ring  
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0]; // Main radius of the ring  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  const visible = (props.visible  !== undefined) ? props.visible : true;
  const widthSegments = (props.widthSegments !== undefined) ? props.widthSegments : 32;
  const heightSegments = (props.heightSegments !== undefined) ? props.heightSegments : 32;
  const phiStart = (props.phiStart !== undefined) ? props.phiStart : 0;
  const phiLength = (props.phiLength !== undefined) ? props.phiLength : 2*Math.PI;
  const thetaStart = (props.thetaStart !== undefined) ? props.thetaStart : 0;
  const thetaLength = (props.thetaLength !== undefined) ? props.thetaLength : 2*Math.PI;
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
    <mesh ref={ref} visible={visible} position={position} onClick={onClick} rotation={rotation}>
      <sphereGeometry 
        args={[
          radius, 
          widthSegments, 
          heightSegments, 
          phiStart,
          phiLength,
          thetaStart,
          thetaLength,
        ]} 
      />      
      <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} side={THREE.DoubleSide}/>
      {hasLabel && 
        <Label visible={visible} ref={labelRef} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} />
      }
    </mesh>
  );
});

export default SphereHollow;
