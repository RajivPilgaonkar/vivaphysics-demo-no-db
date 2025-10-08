import React, {useEffect, useState, forwardRef} from 'react';
import * as THREE from 'three';
import { Points, PointMaterial  } from '@react-three/drei';
import {setPointsFarAway} from './Utilities';

const numPoints = 1000;

const TrackLines = forwardRef((props,ref) => {

  const startPosition = (props.startPosition !== undefined) ? props.startPosition : new THREE.Vector3(0,0,0);
  const length = (props.length !== undefined) ? props.length : 1;
  const angle = (props.angle !== undefined) ? props.angle : 0;
  const color = (props.color !== undefined) ? props.color : '#00ace6';
  const size = (props.size !== undefined) ? props.size : 0.2;
  const transparent = (props.transparent !== undefined) ? props.transparent : true;
  const gap = (props.gap !== undefined) ? props.gap : 0.3;
  const visible = (props.visible !== undefined) ? props.visible : true;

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
  },[props.angle, props.length]);

  const setPoints = () => {

    const point1 = startPosition;
    const point2 = new THREE.Vector3(startPosition.x + length*Math.cos(angle*Math.PI/180), startPosition.y + length*Math.sin(angle*Math.PI/180), startPosition.z);
    const distance = point2.distanceTo(point1);
    const numPoints = Math.floor(distance/gap);
  
    let pointsIndex = 0;
    if (ref.current && ref.current.geometry) {
      for (let k=0; k<numPoints; k++) {
        const px = k*gap*Math.cos(angle*Math.PI/180);
        const py = k*gap*Math.sin(angle*Math.PI/180);
        ref.current.geometry.attributes.position.array[pointsIndex*3] = startPosition.x + px;
        ref.current.geometry.attributes.position.array[pointsIndex*3+1] = startPosition.y + py;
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

export default TrackLines;
