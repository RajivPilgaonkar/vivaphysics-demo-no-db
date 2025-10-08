import React, { forwardRef, useRef } from 'react';
import * as THREE from 'three';
import TruncatedConeShell from './TruncatedConeShell';

const TruncatedConeShellInstances = forwardRef((props, ref) => {
  const {
    radius = 4,
    theta = 60,
    segments = 32,
    color = 'red',
    position = [0, 0, 0],
    visible = true,
    opacity = 1,
    numSlices = 10,
    rotation = [0, 0, 0],
    thetaStart = 0,
    thetaLength = 2*Math.PI,
    shellRefs = useRef([]),
    openEnded = true,
  } = props;

  //const shellRefs = useRef([]);

  shellRefs.current = []; // Reset before render  

  const coneHeight = radius * Math.tan(theta*Math.PI/180);
  const yDiff = coneHeight/numSlices;

  return (
    <group ref={ref} position={position} visible={visible} rotation={rotation}>
      {[...Array(numSlices)].map((_, i) => {

        const ht = coneHeight - i*yDiff;
        const rad = radius/coneHeight * ht;

        return (
          <TruncatedConeShell key={i} ref={el => (shellRefs.current[i] = el)} position={[0, 0 + i*yDiff + yDiff/2, 0]} color={color} opacity={opacity} radius={rad} theta={theta} height={yDiff-0.05} segments={segments} thetaStart={thetaStart} thetaLength={thetaLength} openEnded={openEnded}></TruncatedConeShell>

        ) 

      })}
    </group>
  );
});

export default TruncatedConeShellInstances;
