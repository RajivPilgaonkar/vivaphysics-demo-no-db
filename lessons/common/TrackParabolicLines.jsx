import React, {useEffect, useState, forwardRef} from 'react';
import * as THREE from 'three';
import { Points, PointMaterial  } from '@react-three/drei';
import {setPointsFarAway} from './Utilities';
import {getFlightRange, get_Y_Pos, getFlightRangeHeight} from '../1/ProjectileMotion/common/UtilityFunctions';

const numPoints = 1000;
//const positions = new Float32Array(numPoints * 3);

const TrackParabolicLines = forwardRef((props,ref) => {

  const u = (props.u !== undefined) ? props.u : 20;
  const theta = (props.theta !== undefined) ? props.theta : 60;
  const gravity = (props.gravity !== undefined) ? props.gravity : 10;
  const startPosition = (props.startPosition !== undefined) ? props.startPosition : new THREE.Vector3(0,0,0);
  const color = (props.color !== undefined) ? props.color : '#00ace6';
  const size = (props.size !== undefined) ? props.size : 0.2;
  const transparent = (props.transparent !== undefined) ? props.transparent : true;
  const gap = (props.gap !== undefined) ? props.gap : 0.3;
  const visible = (props.visible !== undefined) ? props.visible : true;
  const displacementFactor = (props.displacementFactor !== undefined) ? props.displacementFactor : 1;
  const yDisplacement = (props.yDisplacement !== undefined) ? props.yDisplacement : 0;

  const [dummyCount, setDummyCount] = useState(0);
  const [positions] = useState(() => new Float32Array(1000 * 3));

  useEffect(()=> {
    setPointsFarAway(numPoints,positions);
    setPoints();

    // Cleanup function: this runs when component is unmounted or dependencies change
    return () => {
      if (ref.current && ref.current.geometry) {
        // Reset the points or dispose of the geometry
        ref.current.geometry.dispose();
        ref.current.material.dispose();
      }
    };    
  },[props.theta, props.u, props.yDisplacement]);

  const setPoints = () => {

    const range = (yDisplacement !== 0) ? getFlightRangeHeight(yDisplacement, u, theta, gravity) : getFlightRange(u, theta, gravity);

    const point1 = startPosition;
    const point2 = new THREE.Vector3(startPosition.x + range, startPosition.y, startPosition.z);
    const distance = point2.distanceTo(point1);
    const numPoints = Math.floor(distance/gap);
  
    let pointsIndex = 0;
    const gap2 = point2.x > point1.x ? gap : -gap;
    if (ref.current && ref.current.geometry) {
      for (let k=0; k<numPoints; k++) {
        const px = k*gap2;
        const py = get_Y_Pos(u, theta, gravity, px);      
        ref.current.geometry.attributes.position.array[pointsIndex*3] = startPosition.x + px/displacementFactor;
        ref.current.geometry.attributes.position.array[pointsIndex*3+1] = startPosition.y + py/displacementFactor;
        ref.current.geometry.attributes.position.array[pointsIndex*3+2] = startPosition.z;    
        pointsIndex++;
      }
    }

    setDummyCount(dummyCount+1);
  
  }

  return (
    <>
        <Points ref={ref} positions={positions} dummy={dummyCount} visible={visible}>
          <PointMaterial
            color={color}
            size={size}
            transparent={transparent}
            side={THREE.DoubleSide}
          />
        </Points>
    </>
  );
});

export default TrackParabolicLines;
