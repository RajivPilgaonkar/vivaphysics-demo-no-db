import { useEffect, forwardRef, useState } from 'react';

const ProjectilePositions = forwardRef((props,ref) => {

  const g = (props.g !== undefined) ? props.g : 10;
  const u = (props.u !== undefined) ? props.u : 20;
  const theta = (props.theta !== undefined) ? props.theta : 60;
  const color = (props.color !== undefined) ? props.color : '#85e085';
  const radius = (props.radius !== undefined) ? props.radius : 0.2;
  const displacementFactor = (props.displacementFactor !== undefined) ? props.displacementFactor : 0.2;
  const origin = (props.origin !== undefined) ? props.origin : [0,0,0];
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  const visible = (props.visible !== undefined) ? props.visible : true;

  // Make `positions` local to the component
  const [positions, setPositions] = useState([]);

  useEffect(() => {
    const newPositions = props.intervals.map((rec) => {
      const pos = getPositionAtTime(rec);
      return [origin[0] + pos[0] / displacementFactor, origin[1] + pos[1] / displacementFactor, origin[2] + pos[2] / displacementFactor];
    });
    setPositions(newPositions);
  }, [props.intervals, u, theta, displacementFactor, origin, g]);

  // Function to calculate position based on time t
  const getPositionAtTime = (t) => {

    const x = u * t * Math.cos(theta*Math.PI/180); // Horizontal position
    const y = u * t * Math.sin(theta*Math.PI/180) - 0.5 * g * t * t; // Vertical position

    return [x, y, 0]; // Return position in 3D space
  };
  
  return (
    <>
        <group ref={ref} visible={visible}>
          {positions.map((pos,index) => {
            return(
              <mesh key={index} position={pos}>
                <sphereGeometry args={[radius, 16, 16]} />
                <meshStandardMaterial color={color} opacity={opacity} transparent={true}/>
              </mesh>
            )
          })}                      
        </group>
    </>
  );
  

});


export default ProjectilePositions;
