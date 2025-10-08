import React, { forwardRef, useRef } from 'react';
import * as THREE from 'three';
import ShellFullThick from './ShellFullThick';

const ShellFullThickInstances = forwardRef((props, ref) => {
  const {
    radius = 4,
    shellThickness = 0.1,
    halfRing = false,
    segments = 32,
    color = 'red',
    position = [0, 0, 0],
    visible = true,
    opacity = 1,
    numSlices = 10,
    rotation = [0, 0, 0],
    shellRefs = useRef([]),
  } = props;

  //const shellRefs = useRef([]);

  shellRefs.current = []; // Reset before render  

  return (
    <group ref={ref} position={position} visible={visible} rotation={rotation}>
      {[...Array(numSlices)].map((_, i) => {

        const outerRadius = 0.5 + (i+1)*(radius-0.5)/numSlices;
        const innerRadius = outerRadius - shellThickness;

        return (
          <ShellFullThick key={i} ref={el => (shellRefs.current[i] = el)}  color={color} opacity={opacity} outerRadius={outerRadius} innerRadius={innerRadius} halfRing={halfRing} segments={segments} ></ShellFullThick>
        ) 

      })}
    </group>
  );
});

export default ShellFullThickInstances;
