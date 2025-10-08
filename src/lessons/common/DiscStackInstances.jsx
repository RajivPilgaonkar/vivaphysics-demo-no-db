import React, { forwardRef, useMemo } from 'react';
import * as THREE from 'three';

const DiscStackInstances = forwardRef((props, ref) => {
  const outerRadius = (props.outerRadius !== undefined) ? props.outerRadius : 2;
  const innerRadius = (props.innerRadius !== undefined) ? props.innerRadius : 1.9;
  const segments = (props.segments !== undefined) ? props.segments : 32;
  const color = (props.color !== undefined) ? props.color : 'red';
  const position = (props.position !== undefined) ? props.position : [0, 0, 0];
  const visible = (props.visible !== undefined) ? props.visible : true;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  const theta = (props.theta !== undefined) ? props.theta : 2 * Math.PI;
  const numSlices = (props.numSlices !== undefined) ? props.numSlices : 10;
  const rotation = (props.rotation !== undefined) ? props.rotation : [-Math.PI / 2, 0, 0];
  const extrude = (props.extrude !== undefined) ? props.extrude : false;
  const cone = (props.cone !== undefined) ? props.cone : false;
  const coneHeight = (props.coneHeight !== undefined) ? props.coneHeight : 5;
  const fullSphere = (props.fullSphere !== undefined) ? props.fullSphere : false;
  const cylinder = (props.cylinder !== undefined) ? props.cylinder : false;

  let thickness = (!cone) ? outerRadius / numSlices : coneHeight/numSlices;
  thickness = (fullSphere) ? 2*thickness : thickness;
  if (cylinder) {
    thickness = coneHeight/numSlices;
  }
  const ringThickness = outerRadius - innerRadius;
  const transparent = opacity < 1;

  const extrudeSettings = {
    depth: thickness-0.05,
    bevelEnabled: false,
    curveSegments: segments,
  };

  // Move shape creation outside loop (still dynamic inside map)
  const createRingShape = (oRad, iRad) => {
    const shape = new THREE.Shape();

    if (theta === 2*Math.PI) {
      shape.absarc(0, 0, oRad, 0, theta, false);

      const hole = new THREE.Path();
      hole.absarc(0, 0, iRad, 0, theta, true);

      shape.holes.push(hole);

    } else {
      shape.absarc(0, 0, oRad, 0, theta, false);
      shape.lineTo(iRad*Math.cos(theta),iRad*Math.sin(theta));
      shape.absarc(0, 0, iRad, theta, 0, true);
      shape.lineTo(oRad*Math.cos(0),iRad*Math.sin(0));
    }

    return shape;
  };


  return (
    <group ref={ref} position={position} visible={visible} rotation={rotation}>
      {[...Array(numSlices)].map((_, i) => {

        let h = fullSphere ? -outerRadius + i * thickness : i * thickness;
        const alpha = Math.asin(h / outerRadius);
        let oRingRadius = (!cone) ? outerRadius * Math.cos(alpha) : (outerRadius/coneHeight)*(coneHeight-h);
        let iRingRadius = (oRingRadius > ringThickness) ? oRingRadius - ringThickness : 0.01;        

        if (cylinder) {
          oRingRadius = outerRadius;
          iRingRadius = oRingRadius-ringThickness;
        }

        const shape = createRingShape(oRingRadius, iRingRadius);

        return extrude ? (
          <mesh
            key={i}
            position={[0, 0, h]}
            visible={visible}
          >
            <extrudeGeometry args={[shape, extrudeSettings]} />
            <meshStandardMaterial
              color={color}
              opacity={opacity}
              transparent={transparent}
              side={THREE.DoubleSide}
            />
          </mesh>
        ) : (
          <mesh
            key={i}
            position={[0, 0, h]}
            visible={visible}
          >
            <shapeGeometry args={[shape]} />
            <meshStandardMaterial
              color={color}
              opacity={opacity}
              transparent={transparent}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
});

export default DiscStackInstances;
