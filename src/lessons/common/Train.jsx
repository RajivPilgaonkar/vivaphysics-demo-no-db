import React, {Suspense, forwardRef, useEffect} from 'react';
import { useGLTF } from '@react-three/drei';

const Train = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : [1,1,1];
  
  const train = useGLTF('./models/train/train.glb');


  /*=====================================================================*/
  return (
    <>
      <Suspense>
        <>
          <group ref={ref} position={position} scale={scale}>          
            <primitive                
              object={train.scene} 
              position={[0, 0, 0]} 
            />
          </group>
        </>
      </Suspense>
    </>
  );
});

export default Train;
