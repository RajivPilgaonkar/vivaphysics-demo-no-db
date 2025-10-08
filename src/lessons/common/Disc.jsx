import React, { forwardRef } from 'react';
import { Extrude } from '@react-three/drei';
import * as THREE from 'three';

const Disc = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const radius = (props.radius !== undefined) ? props.radius : 1;
  const thickness = (props.thickness !== undefined) ? props.thickness : 0.1;
  const color = (props.color !== undefined) ? props.color : '#99ccff';
  const extrude = (props.extrude !== undefined) ? props.extrude : true;
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const lineColor = (props.lineColor !== undefined) ? props.lineColor : '#ff8080';
  const displayLine = (props.displayLine !== undefined) ? props.displayLine : true;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  const visible = (props.visible !== undefined) ? props.visible : true;
  const curveSegments = (props.curveSegments !== undefined) ? props.curveSegments : 12;

  // Define a circular shape using THREE.Shape
  const shape = React.useMemo(() => {
    const circle = new THREE.Shape();
    circle.absarc(0, 0, radius, 0, Math.PI * 2, false);
    return circle;
  }, [radius]);

  const extrudeSettings = {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: curveSegments
  };

  // Geometry for the radial line
  const lineGeometry = React.useMemo(() => {
    const points = [new THREE.Vector3(0, 0, thickness + 0.001), new THREE.Vector3(radius, 0, thickness + 0.001)];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    return geometry;
  },[radius, thickness]);

  const transparent = opacity < 1;

  return (
    <group ref={ref} position={position} scale={[scale, scale, 1]} rotation={rotation} visible={visible}>
      <mesh >
        {extrude ? (
          <Extrude args={[shape, extrudeSettings]}>
            <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} side={THREE.DoubleSide} depthWrite={false}/>
          </Extrude>
        ) : (
          <>
            <shapeGeometry args={[shape]} />
            <meshStandardMaterial color={color} opacity={opacity} transparent={transparent} side={THREE.DoubleSide} depthWrite={false}/>
          </>
        )}
      </mesh>

      {displayLine &&
        <group position={[0, 0, 0.001]}>
          <line geometry={lineGeometry}>
            <lineBasicMaterial color={lineColor} linewidth={1} />
          </line>   
        </group>
      }   

    </group>
  );
});

export default Disc;
