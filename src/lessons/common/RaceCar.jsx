import React, {forwardRef, Suspense, useMemo, useEffect, useRef, useImperativeHandle } from 'react';
import {useGLTF } from '@react-three/drei';

const RaceCar = forwardRef((props, ref) => {
    
  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const visible = (props.visible !== undefined) ? props.visible : true;

  const raceCar = useGLTF('./models/car/racecar.gltf');    

  // Deep clone the scene so each instance is unique
  const clonedScene = useMemo(() => raceCar.scene.clone(true), [raceCar.scene]);

  return (
    <>
      <Suspense>
        <group ref={ref} position={position} rotation={rotation} scale={scale} visible={visible}>
          <primitive              
            object={clonedScene} 
          />
        </group>
      </Suspense>
    </>
  )

});

export default RaceCar;
