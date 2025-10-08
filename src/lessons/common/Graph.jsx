import React, { useMemo, forwardRef } from 'react';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

const Graph = forwardRef((props, ref) => {

  const gap = (props.gap !== undefined) ? props.gap : 1;
  const gapX = (props.gapX !== undefined) ? props.gapX : 1;
  const range = (props.range !== undefined) ? props.range : [0,5];
  const colorCurve = (props.colorCurve !== undefined) ? props.colorCurve : '#80dfff';
  const colorArea = (props.colorArea !== undefined) ? props.colorArea : 'lightgreen';
  const factorX = (props.factorX !== undefined) ? props.factorX : 1;
  const factorY = (props.factorY !== undefined) ? props.factorY : 1;
  const step = (props.step !== undefined) ? props.step : 1;
  const lineWidth = (props.lineWidth !== undefined) ? props.lineWidth : 2;
  const opacity = (props.opacity !== undefined) ? props.opacity : 0.7;
  const origin = (props.origin !== undefined) ? props.origin : [0,0,0];
  const visible = (props.visible !== undefined) ? props.visible : true;

  const points = useMemo(() => {
    const curvePoints = [];

    for (let x = range[0]; x <= range[1]; x += step) {
      curvePoints.push(new THREE.Vector3(x*gapX, props.func(x*factorX)*gap/factorY, 0));
    }
    curvePoints.push(new THREE.Vector3(range[1]*gapX, props.func(range[1]*factorX)*gap/factorY, 0));

    return curvePoints;
  }, [props.func, range]);

  const areaShape = useMemo(() => {
    const shape = new THREE.Shape();

    // Start at the first point on the x-axis
    shape.moveTo(range[0]*gapX, 0);

    for (let x = range[0]; x <= range[1]; x += step) {
      shape.lineTo(x*gapX, props.func(x*factorX)*gap/factorY);
    }
    shape.lineTo(range[1]*gapX, props.func(range[1]*factorX)*gap/factorY);

    // Return back to the x-axis
    if (props.func(range[1]*factorX)*gap/factorY >= 0) {
      shape.lineTo(range[1]*gapX, 0);
    } else {
      shape.lineTo(0, props.func(range[1]*factorX)*gap/factorY);
    }
    shape.closePath();

    return shape;
  }, [props.func, range]);

  return (
    <>
      <group position={origin} visible={visible}>

        {/* Area under the curve */}
        <mesh ref={props.graphAreaRef}>
          <shapeGeometry args={[areaShape]} />
          <meshBasicMaterial color={colorArea} opacity={opacity} transparent side={THREE.DoubleSide}/>
        </mesh>

        {/* Curve */}
        <Line ref={ref} points={points} color={colorCurve} lineWidth={lineWidth} />

      </group>
    </>
  );
});

export default Graph;
