import React, { forwardRef } from "react";
import { Line } from "@react-three/drei";
import { useMemo } from "react";
import {Html } from '@react-three/drei';

const AxisLabelled = forwardRef((props,ref) => {

  const gap = (props.gap !== undefined) ? props.gap : 1;
  const range = (props.range !== undefined) ? props.range : [0,5];
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  const color = (props.color !== undefined) ? props.color : ['lightblue','#ff8080'];
  const tickSize = (props.tickSize !== undefined) ? props.tickSize : 0.2;
  const label_y_pos = (props.label_y_pos !== undefined) ? props.label_y_pos : -0.5;
  const fontSize = (props.fontSize !== undefined) ? props.fontSize : 16;
  const labelWidth = (props.labelWidth !== undefined) ? props.labelWidth : 20;
  let labelBackground = (props.labelBackground !== undefined) ? props.labelBackground : ['lightblue','#99ffbb'];
  const origin = (props.origin !== undefined) ? props.origin : [0,0,0];
  const factor = (props.factor !== undefined) ? props.factor : 1;
  const displayEnds = (props.displayEnds !== undefined) ? props.displayEnds : [false,true];
  const rotationZ = (props.rotationZ !== undefined) ? props.rotationZ : 0;
  const skipZero = (props.skipZero !== undefined) ? props.skipZero : true;
  const skipTicks = (props.skipTicks !== undefined) ? props.skipTicks : false;
  const label = (props.label !== undefined) ? props.label : '';
  const visible = (props.visible !== undefined) ? props.visible : true;

  const transparent = (opacity < 1) ? true : null;

  // Generate tick positions and labels
  const ticks = useMemo(() => {
    const positions = [];
    for (let i = range[0]; i <= range[1]; i++) {
      if (!skipZero || i!==0) {
        positions.push(i * gap);
      }
    }
    return positions;
  }, [gap, range]);

  return (
    <group ref={ref} position={origin} rotation-z={rotationZ*Math.PI/180} visible={visible}>
      {/* Main Line */}
      <Line
        points={[
          [range[0] * gap - gap/2, 0, 0],
          [range[1] * gap + gap/2, 0, 0],
        ]}
        color={color[0]}
        lineWidth={2}
        opacity={opacity}
        transparent={transparent}
      />

      {/* Left Arrow */}
      {displayEnds[0] &&
        <mesh position={[-range[0] * gap - gap/2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.15, 0.3, 16]} />
          <meshStandardMaterial color={color[1]} opacity={opacity} transparent={transparent}/>
        </mesh>
      }

      {/* Right Arrow */}
      {displayEnds[1] &&
        <mesh position={[range[1] * gap + gap/2, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.15, 0.3, 16]} />
          <meshStandardMaterial color={color[0]} opacity={opacity} transparent={transparent}/>
        </mesh>
      }

      {label.length > 0 && visible &&
        <Html
          position={[range[1] * gap + gap/2 + 0.5, 0, 0]}
          center={true}
          wrapperClass="label"
        >
          <div style={{fontSize: fontSize, textAlign: 'center', paddingLeft: 3, paddingRight: 3, margin: 0}}>{label}</div> 
        </Html>
      }

      {/* Tick Marks and Labels */}
      {!skipTicks && visible &&
        ticks.map((pos, index) => (
          <group key={pos}>
            {/* Tick */}

            <Line
              points={[
                [pos, -tickSize / 2, 0],
                [pos, tickSize / 2, 0],
              ]}
              color={(pos>=0) ? color[0]: color[1]}
              lineWidth={1}
              opacity={opacity}
              transparent={transparent}
            />          

            <Html
              position={[pos,label_y_pos,0]}
              center={true}
              wrapperClass="label"
            >
              <div style={{fontSize: fontSize, width: labelWidth, textAlign: 'center', background: (index%2 === 0) ? labelBackground[0] : labelBackground[1], padding: 0, margin: 0}}>{pos*factor/gap}</div> 
            </Html>

          </group>
        ))
      }

    </group>
  );
});

export default AxisLabelled;
