import React, {forwardRef, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { Line2 } from 'three-stdlib';
import { LineMaterial } from 'three-stdlib';
import { LineGeometry } from 'three-stdlib';

const RopeOnHemisphere = forwardRef((props, ref) => {

  const radius = (props.radius !== undefined) ? props.radius : 5;
  const fromAngle = (props.fromAngle !== undefined) ? props.fromAngle : 0;
  const toAngle = (props.toAngle !== undefined) ? props.toAngle : 180;
  const colorCurve = (props.colorCurve !== undefined) ? props.colorCurve : '#cc5200';
  const lineWidth = (props.lineWidth !== undefined) ? props.lineWidth : 0.01;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const visible = (props.visible !== undefined) ? props.visible : true;
  const geometryRef = (props.lineGeomRef !== undefined) ? props.lineGeomRef : null;

  const lineRef = useRef();
  const groupRef = useRef();

  useEffect(() => {

    const ropePoints = [];
    ropePoints.push(new THREE.Vector3(radius*Math.cos(fromAngle*Math.PI/180),radius*Math.sin(fromAngle*Math.PI/180),0));
    for (var theta=fromAngle; theta<=toAngle; theta++) {
      ropePoints.push(new THREE.Vector3(radius*Math.cos(theta*Math.PI/180), radius*Math.sin(theta*Math.PI/180), 0));
    }

    const positions = ropePoints.flatMap(p => [p.x, p.y, p.z]);

    const geometry = new LineGeometry();
    if (geometryRef !== null && geometryRef.current) {
      geometryRef.current = geometry;
    }
    geometry.setPositions(positions);

    const material = new LineMaterial({
      color: new THREE.Color(colorCurve),
      linewidth: lineWidth,
      transparent: true,
      opacity: opacity,
      depthTest: true,
      vertexColors: false,
      dashed: false,
    });

    const line = new Line2(geometry, material);
    line.computeLineDistances();
    line.visible = visible;

    lineRef.current = line;
    if (ref) ref.current = { line, geometry };    

    groupRef.current.add(line);

  }, [colorCurve, lineWidth, opacity, visible]);

  return (
    <>
    <group ref={groupRef} position={position} visible={visible}>
      {lineRef.current && <primitive object={lineRef.current} />}
    </group>    </>
  );
});

export default RopeOnHemisphere;
