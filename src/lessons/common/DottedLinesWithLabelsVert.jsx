import { Html, Line } from "@react-three/drei";
import React, { useMemo, forwardRef } from "react";

const DottedLinesWithLabelsVert = forwardRef((props, ref) => {

  const numPoints = (props.numPoints !== undefined) ? props.numPoints : 4;
  const velocity = (props.velocity !== undefined) ? props.velocity : 1;
  const acceleration = (props.acceleration !== undefined) ? props.acceleration : 1;
  const initDisplacement = (props.initDisplacement !== undefined) ? props.initDisplacement : 0;
  const displacementFactor = (props.displacementFactor !== undefined) ? props.displacementFactor : 1;
  const visible = (props.visible !== undefined) ? props.visible : true;
  const displayVelocity = (props.displayVelocity !== undefined) ? props.displayVelocity : false;
  const displayDisplacement = (props.displayDisplacement !== undefined) ? props.displayDisplacement : true;
  const displayTime = (props.displayTime !== undefined) ? props.displayTime : true;

  // Calculate positions of the dotted lines and labels
  const linesData = useMemo(() => {
    const data = [];
    for (let t = 1; t <= numPoints; t++) {
      const distance = initDisplacement + velocity * t + 0.5 * acceleration * t ** 2;
      const distanceScreen = distance/displacementFactor;
      const vel = velocity + acceleration * t;
      data.push({ time: t, distance, distanceScreen, velocity: vel });
    }
    data.unshift({ time: 0, distance: 0, distanceScreen: 0, velocity: 0 });
    return data;
  }, [velocity, acceleration, initDisplacement, numPoints]);

  return (
    <>
      <group ref={ref} position={props.position} visible={visible}>
        {linesData.map((point, index) => (
          <group key={index} position={[0, point.distanceScreen, 0]}>
            {/* Vertical Dotted Line */}
            <Line
              points={[
                [1, 0, 0],
                [0, 0, 0],                
              ]}
              color="gray"
              lineWidth={1}
              visible={visible}
              //dashed
            />
            {/* Time Label (Top) */}
            {point.time > 0 && visible && displayTime &&
              <Html position={[1.3, 0, 0]} center>
                <div style={{ color: "#ffb3b3", fontSize: "16px" }}>{`${point.time}s`}</div>
              </Html>
            }
            {/* Distance Label (Bottom) */}
            {point.time > 0 && visible && displayDisplacement &&
              <Html position={[-0.6, 0, 0]} center>
                <div style={{ color: "#99d6ff", fontSize: "16px" }}>{`${(point.distance).toFixed(1)}m`}</div>
              </Html>
            }
            {/* Velocity Label (Bottom) */}
            {point.time > 0 && visible && displayVelocity &&
              <Html position={[2.3, 0, 0]} center>
                <div style={{ color: "#99d6ff", fontSize: "16px" }}>{`${(point.velocity).toFixed(1)}m/s`}</div>
              </Html>
            }
          </group>
        ))}
      </group>
    </>
  );

});

export default DottedLinesWithLabelsVert;


