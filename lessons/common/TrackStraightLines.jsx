import React, {useEffect, useState, forwardRef} from 'react';
import * as THREE from 'three';
import { Points, PointMaterial  } from '@react-three/drei';
import {setPointsFarAway} from '../common/Utilities';

const numPoints = 1000;

const TrackStraightLines = forwardRef((props,ref) => {

  const segments = (props.segments !== undefined) ? props.segments : [];
  const color = (props.color !== undefined) ? props.color : '#00ace6';
  const size = (props.size !== undefined) ? props.size : 0.2;
  const transparent = (props.transparent !== undefined) ? props.transparent : true;
  const gap = (props.gap !== undefined) ? props.gap : 0.3;
  const visible = (props.visible !== undefined) ? props.visible : true;

  const [dummyCount, setDummyCount] = useState(0);
  const [positions] = useState(() => new Float32Array(numPoints * 3));

  useEffect(()=> {
    setPointsFarAway(numPoints,positions);
    setPoints();

    // Cleanup function: this runs when component is unmounted or dependencies change
    return () => {
      if (ref.current && ref.current.geometry) {
        // Reset the points or dispose of the geometry
        ref.current.geometry.dispose();
      }
    };    

  },[]);

  const setPoints = () => {

    let numPoints = 0;
    for (let i=0; i<segments.length-1; i++) {
      const point1 = new THREE.Vector3(segments[i][0],segments[i][1],segments[i][2]);
      const point2 = new THREE.Vector3(segments[i+1][0],segments[i+1][1],segments[i+1][2]);
      const distance = point2.distanceTo(point1);
      numPoints += Math.floor(distance/gap);
    }
  
    let pointsIndex = 0;
    if (ref.current && ref.current.geometry) {
      for (let j=0; j<segments.length-1; j++) {
        const point1 = new THREE.Vector3(segments[j][0],segments[j][1],segments[j][2]);
        const point2 = new THREE.Vector3(segments[j+1][0],segments[j+1][1],segments[j+1][2]);
        const distance = point2.distanceTo(point1);
        const numPointsInSegment = Math.floor(distance/gap);
        for (let k=0; k<numPointsInSegment; k++) {
          const t = k / (numPointsInSegment + 1);
          const point = new THREE.Vector3().lerpVectors(point1, point2, t);
          ref.current.geometry.attributes.position.array[pointsIndex*3] = point.x;
          ref.current.geometry.attributes.position.array[pointsIndex*3+1] = point.y;
          ref.current.geometry.attributes.position.array[pointsIndex*3+2] = point.z;    
          pointsIndex++;
        }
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
          />
        </Points>
    </>
  );
});

export default TrackStraightLines;
