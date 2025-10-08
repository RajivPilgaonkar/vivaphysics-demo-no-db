import React, { useMemo, forwardRef } from 'react';
import Label from './Label';
import * as THREE from 'three';

const Tube = forwardRef((props, ref) => {
  const start = (props.start !== undefined) ? props.start : [0, 0, 0];
  const end = (props.end !== undefined) ? props.end : [0, 1, 0];
  const radius = (props.radius !== undefined) ? props.radius : 0.05;
  const color = (props.color !== undefined) ? props.color : 'orange';
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const position = (props.scale !== undefined) ? props.position : [0,0,0];

  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;
  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : undefined;
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const rTheta = (hasLabel) ? [labelRTheta[0],labelRTheta[1],0] : {};

  const { quaternion, length } = useMemo(() => {
    const startVec = new THREE.Vector3(...start);
    const endVec = new THREE.Vector3(...end);
    const direction = new THREE.Vector3().subVectors(endVec, startVec);
    const length = direction.length();

    //const position = new THREE.Vector3().addVectors(startVec, endVec).multiplyScalar(0.5);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize()
    );

    return { quaternion, length };
  }, [start, end]);

  return (
    <mesh ref={ref} position={position} quaternion={quaternion} scale={[1,scale,1]} >
      <cylinderGeometry args={[radius, radius, length, 8]} />
      <meshStandardMaterial color={color} />
      {hasLabel && 
        <Label visible={visible} ref={labelRef} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} />
      }
    </mesh>
  );
});

export default Tube;