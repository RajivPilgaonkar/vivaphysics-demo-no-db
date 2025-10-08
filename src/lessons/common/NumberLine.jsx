import React from "react";
import { Line } from "@react-three/drei";
import { useMemo } from "react";
import {Html } from '@react-three/drei';

const NumberLine = (props) => {

  const gap = (props.gap !== undefined) ? props.gap : 1;
  const range = (props.range !== undefined) ? props.range : 10;
  const color = (props.color !== undefined) ? props.color : ['lightblue','#ff8080'];
  const tickSize = (props.tickSize !== undefined) ? props.tickSize : 0.2;
  const label_y_pos = (props.label_y_pos !== undefined) ? props.label_y_pos : -0.5;
  const fontSize = (props.fontSize !== undefined) ? props.fontSize : 16;
  const labelWidth = (props.labelWidth !== undefined) ? props.labelWidth : 20;
  let labelBackground = (props.labelBackground !== undefined) ? props.labelBackground : ['lightblue','#99ffbb'];
  const origin = (props.origin !== undefined) ? props.origin : [0,0,0];
  const factor = (props.factor !== undefined) ? props.factor : 1;
  const onlyHalf = (props.factor !== undefined) ? props.onlyHalf : false;
  const skipTicks = (props.skipTicks !== undefined) ? props.skipTicks : false;

  // Generate tick positions and labels
  const ticks = useMemo(() => {
    const positions = [];
    const from = (onlyHalf) ? 0 : -range;
    for (let i = from; i <= range; i++) {
      positions.push(i * gap);
    }
    return positions;
  }, [gap, range]);

  return (
    <group position={origin}>
      {/* Main Line */}
      <Line
        points={[
          [onlyHalf ? 0 : -range * gap - gap/2, 0, 0],
          [range * gap + gap/2, 0, 0],
        ]}
        color={color[0]}
        lineWidth={2}
      />

      {/* Left Arrow */}
      {!onlyHalf &&
        <mesh position={[-range * gap - gap/2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.15, 0.3, 16]} />
          <meshStandardMaterial color={color[1]} />
        </mesh>
      }

      {/* Right Arrow */}
      <mesh position={[range * gap + gap/2, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.15, 0.3, 16]} />
        <meshStandardMaterial color={color[0]} />
      </mesh>

      {/* Tick Marks and Labels */}
      {!skipTicks && ticks.map((pos, index) => (
        <group key={pos}>
          {/* Tick */}

          <Line
            points={[
              [pos, -tickSize / 2, 0],
              [pos, tickSize / 2, 0],
            ]}
            color={(pos>=0) ? color[0]: color[1]}
            lineWidth={1}
          />          

          <Html
            position={[pos,label_y_pos,0]}
            center={true}
            wrapperClass="label"
          >
            <div style={{fontSize: fontSize, width: labelWidth, textAlign: 'center', background: (index%2 === 0) ? labelBackground[0] : labelBackground[1], padding: 0, margin: 0}}>{pos*factor/gap}</div> 
          </Html>

        </group>
      ))}

    </group>
  );
};

export default NumberLine;
