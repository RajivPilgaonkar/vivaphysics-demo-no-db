import React, { useMemo, forwardRef } from 'react';
import Label from './Label';
import * as THREE from 'three';

const ArrowCurved = forwardRef((props, ref) => {
  
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const radius = (props.radius !== undefined) ? props.radius : 1;
  const arc = (props.arc !== undefined) ? props.arc : Math.PI / 6;
  const color = (props.color !== undefined) ? props.color : '#ff0000';  
  const clockwise = (props.clockwise !== undefined) ? props.clockwise : false;
  const thickness = (props.thickness !== undefined) ? props.thickness : 0.02;
  const tipSize = (props.tipSize !== undefined) ? props.tipSize : 0.15;
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  const visible = (props.visible !== undefined) ? props.visible : true;

  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;
  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : undefined;
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const rTheta = (hasLabel) ? [labelRTheta[0],labelRTheta[1],0] : {};

  const points = useMemo(() => {
    const curve = new THREE.ArcCurve(
      0, 0,                   // center x, y
      radius,                // radius
      0, arc * (clockwise ? -1 : 1), // start to end angle
      clockwise              // clockwise or not
    );
    return curve.getPoints(50);
  }, [radius, arc, clockwise]);

  const curvePath = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p.x, p.y, 0)));
    const path = new THREE.CurvePath();
    path.add(curve);
    return path;
  }, [points]);

  // Arrowhead position and orientation
  const tipPosition = useMemo(() => {
    const last = points[points.length - 1];
    return new THREE.Vector3(last.x, last.y, 0);
  }, [points]);

  const tipQuaternion = useMemo(() => {
    const tangent = new THREE.Vector3(
      points[points.length - 1].x - points[points.length - 2].x,
      points[points.length - 1].y - points[points.length - 2].y,
      0
    ).normalize();
    const defaultUp = new THREE.Vector3(0, 1, 0); // Cone points up by default
    const quat = new THREE.Quaternion().setFromUnitVectors(defaultUp, tangent);
    return quat;
  }, [points]);

  return (
    <group ref={ref} position={position} scale={scale} rotation={rotation} opacity={opacity} visible={visible}>
      {/* Tube path */}
      <mesh>
        <tubeGeometry args={[curvePath, 64, thickness, 8, false]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {/* Arrowhead */}
      <mesh position={tipPosition} quaternion={tipQuaternion}>
        <coneGeometry args={[tipSize, tipSize * 2, 12]} />
        <meshStandardMaterial color={color} />
        {hasLabel && 
          <Label visible={visible} ref={labelRef} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} />
        }
      </mesh>      
    </group>
  );
});

export default ArrowCurved;
