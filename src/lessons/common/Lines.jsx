import React from 'react';
import {Line } from '@react-three/drei';

import './Common.css';

function Lines (props) {

  const points = (props.points !== undefined) ? props.points : [[0,0,0],[1,0,0]];
  const color = (props.color !== undefined) ? props.color : 'red';
  const lineWidth = (props.lineWidth !== undefined) ? props.lineWidth : 2;
  const dashed = (props.dashed !== undefined) ? props.dashed : false;
  const visible = (props.visible !== undefined) ? props.visible : true;

  return (
    <>
      <Line
        points={points}
        color={color}
        lineWidth={lineWidth}
        dashed={dashed}
        dashSize={0.5}
        vertexColors={[[1,0,0], [0,1,0], [0,0,1]]}
        scale={2}
        visible={visible}
      >
      </Line>
    </>
  );
};

export default Lines;
