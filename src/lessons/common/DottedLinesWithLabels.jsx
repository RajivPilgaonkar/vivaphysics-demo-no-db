import { Html, Line } from "@react-three/drei";
import React, { useMemo, forwardRef } from "react";

const DottedLinesWithLabels = forwardRef((props, ref) => {

  const numPoints = (props.numPoints !== undefined) ? props.numPoints : 4;
  const velocity = (props.velocity !== undefined) ? props.velocity : 1;
  const acceleration = (props.acceleration !== undefined) ? props.acceleration : 1;
  const displacementFactor = (props.displacementFactor !== undefined) ? props.displacementFactor : 1;
  const visible = (props.visible !== undefined) ? props.visible : true;
  const displayVelocity = (props.displayVelocity !== undefined) ? props.displayVelocity : false;

  // Calculate positions of the dotted lines and labels
  const linesData = useMemo(() => {
    const data = [];
    for (let t = 1; t <= numPoints; t++) {
      const distance = velocity * t + 0.5 * acceleration * t ** 2;
      const distanceScreen = distance/displacementFactor;
      const vel = velocity + acceleration * t;
      data.push({ time: t, distance, distanceScreen, velocity: vel });
    }
    data.unshift({ time: 0, distance: 0, distanceScreen: 0, velocity: 0 });
    return data;
  }, [velocity, acceleration, numPoints]);

  return (
    <>
      <group ref={ref} position={props.position} visible={visible}>
        {linesData.map((point, index) => (
          <group key={index} position={[point.distanceScreen, 0, 0]}>
            {/* Vertical Dotted Line */}
            <Line
              points={[
                [0, 1, 0],
                [0, 0, 0],
              ]}
              color="gray"
              lineWidth={1}
              //dashed
            />
            {/* Time Label (Top) */}
            {point.time > 0 && visible &&
              <Html position={[0, 1.3, 0]} center>
                <div style={{ color: "#ffb3b3", fontSize: "16px" }}>{`${point.time}s`}</div>
              </Html>
            }
            {/* Distance Label (Bottom) */}
            {point.time > 0 && visible &&
              <Html position={[0, -0.3, 0]} center>
                <div style={{ color: "#99d6ff", fontSize: "16px" }}>{`${(point.distance).toFixed(1)}m`}</div>
              </Html>
            }
            {/* Velocity Label (Bottom) */}
            {point.time > 0 && visible && displayVelocity &&
              <Html position={[0, -0.8, 0]} center>
                <div style={{ color: "#99d6ff", fontSize: "16px" }}>{`${(point.velocity).toFixed(1)}m/s`}</div>
              </Html>
            }
          </group>
        ))}
      </group>
    </>
  );

});

export default DottedLinesWithLabels;


