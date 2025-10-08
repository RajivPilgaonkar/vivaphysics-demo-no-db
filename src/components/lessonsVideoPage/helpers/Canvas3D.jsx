import React, { useEffect, lazy, Suspense, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber'
import { PerspectiveCamera, OrthographicCamera, OrbitControls, Sky } from '@react-three/drei'
import FallbackLoading from './FallbackLoading';
import CameraSetup from './CameraSetup';
import {clearCanvas} from '../../../lessons/common/Utilities';
import Lesson1 from '../../../lessons/1/dummy/AM_002';
import Lesson2 from '../../../lessons/1/dummy/AM_009';
import Lesson3 from '../../../lessons/1/dummy/RO_029';
import Lesson4 from '../../../lessons/1/dummy/CO_019';
import Lesson5 from '../../../lessons/1/dummy/CO_022';
import Lesson6 from '../../../lessons/1/dummy/MO_004';

let compVar = {};
const frontCameraPosition = [0, 0.5, 10];
const topCameraPosition = [0,10,0];

function Canvas3D (props) {

  const [renderToggle, setRenderToggle] = useState(false);  

  const cameraRef = useRef();
  const canvasRef = useRef();
  const orbitControlRef = useRef();
  const pointLight1Ref = useRef();
  const pointLight2Ref = useRef();
  const pointLight3Ref = useRef();

  {/*===<Canvas3D lessonPath={compVar.lessonPath} mode={compVar.displayTypes_id}></Canvas3D>===*/}

  //const lessons = import.meta.glob('../../../lessons/1/ProjectileMotion/*.jsx');
  const lessons = import.meta.glob('../../../lessons/**/*.jsx');

  // This current file is in the helpers directory, so one lower that what the props sends
  //const LessonComponent = lazy(() => import(/* @vite-ignore */ '../' + props.lessonPath));
  //const LessonComponent = lazy(() => import(/* @vite-ignore */ lessons[`../${props.lessonPath}`]()));

console.log('lessonPath',props);  
  const lessonPath = `../${props.lessonPath}`;

  const LessonComponent = lazy(() => {

    const importFunction = lessons[lessonPath];
    
    if (importFunction) {
      return importFunction();
    } else {
      return Promise.reject(new Error(`Module not found: ${lessonPath}`));
    }
  });

  //**********************************************************/
  // This should execute only once and not on every render
  // Ensure that 2nd argument is []
  // This is called once when the component mounts
  useEffect (() => {
    // Object for component variables
    compVar = {
      errorMsg: '', renderToggle: false,
    }   

    // This is called once when the component un-mounts (cleanup)
    // Perform any cleanup tasks here, such as clearing timers or subscriptions
    return () => {
    };
  }, []);

  //**********************************************************/
  // This should execute only when the errorMsg changes
  // Ensure that 2nd argument is [errorMsg]
  // After 5 sec, the error message is auto-closed
  useEffect (() => {
    if (compVar.errorMsg > '') {
      setTimeout(() => {
        compVar.errorMsg = '';
        forceRender();
      }, 5000)
    }

    // This is called once when the component un-mounts (cleanup)
    // Perform any cleanup tasks here, such as clearing timers or subscriptions
    return () => {
    };

  }, [compVar.errorMsg]);

  useEffect(() => {

    return () => {
      if (canvasRef.current) {
        const gl = canvasRef.current.gl;
        if (gl) {
          gl.dispose?.();
        }
      }
    };
  }, [props.lessonPath, props.srNo]);  

  //**********************************************************/
  const DummyGL = (props) => {
    /*=== Dummy component constructed this way since useThree can be used only inside <Canvas> ===*/
    const { gl } = useThree();

    if (props.canvasRef.current) {
      // Clear the canvas
      gl.clear(true, true, true); // Clears color, depth, and stencil buffers      
      clearCanvas(props.canvasRef.current, gl);
    }

    return <></>;

  };

  //**********************************************************/
  const forceRender = () => {
    // Force a render
    setRenderToggle(renderToggle => {return !renderToggle});    
  
    // just a dummy line to get rid of the compiler message
    compVar.renderToggle = renderToggle;
  }

  //**********************************************************/
  const renderContent = () => {

console.log('lesson===',lessonPath,props.mode); 

    return (
      <div style={{height: '100%', width: '100%', flexDirection: 'column'}}>

        <Canvas key={`${props.lessonPath}-${props.srNo}`}  ref={canvasRef} style={{width: '100%', height: '100%'}}>

          <DummyGL key={`${props.lessonPath}-${props.srNo}`} canvasRef={canvasRef}></DummyGL>

          <OrbitControls ref={orbitControlRef} enableRotate={false} enableZoom={false} enablePan={false}/>

          {<color args={['#1b1818']} attach="background" />}

          {1===2 &&<Sky turbidity={8} rayleigh={0.1} mieCoefficient={0.005} mieDirectionalG={0.3} sunPosition={[1, 0, 0]} /*inclination={0} azimuth={0.55}*/ /> }

          <PerspectiveCamera ref={cameraRef} makeDefault fov={50} position={frontCameraPosition} aspect={16/9}/>
          <CameraSetup cameraRef={cameraRef} orbitControlRef={orbitControlRef} frontCameraPosition={frontCameraPosition} topCameraPosition={topCameraPosition}></CameraSetup>
          {1===2 && <OrthographicCamera position={[0, 0.5, 7]} />}

          <ambientLight intensity={ 1.2 } />
          <pointLight ref={pointLight1Ref} intensity={2} position={[0,3,0]} />
          <pointLight ref={pointLight2Ref} intensity={20} position={[-4,0,0]} />
          <pointLight ref={pointLight3Ref} intensity={20} position={[4,0,0]} />

          <Suspense fallback={<FallbackLoading/>}>
            {props.mode === 1 && props.srNo === 1 &&
              <Lesson1 key2={lessonPath} mode={props.mode} orbitControlRef={orbitControlRef} pointLight1Ref={pointLight1Ref} pointLight2Ref={pointLight2Ref} pointLight3Ref={pointLight3Ref}></Lesson1>
            }
            {props.mode === 1 && props.srNo === 2 &&
              <Lesson2 key2={lessonPath} mode={props.mode} orbitControlRef={orbitControlRef} pointLight1Ref={pointLight1Ref} pointLight2Ref={pointLight2Ref} pointLight3Ref={pointLight3Ref}></Lesson2>
            }
            {props.mode === 1 && props.srNo === 3 &&
              <Lesson3 key2={lessonPath} mode={props.mode} orbitControlRef={orbitControlRef} pointLight1Ref={pointLight1Ref} pointLight2Ref={pointLight2Ref} pointLight3Ref={pointLight3Ref}></Lesson3>
            }
            {props.mode === 1 && props.srNo === 4 &&
              <Lesson4 key2={lessonPath} mode={props.mode} orbitControlRef={orbitControlRef} pointLight1Ref={pointLight1Ref} pointLight2Ref={pointLight2Ref} pointLight3Ref={pointLight3Ref}></Lesson4>
            }
            {props.mode === 1 && props.srNo === 5 &&
              <Lesson5 key2={lessonPath} mode={props.mode} orbitControlRef={orbitControlRef} pointLight1Ref={pointLight1Ref} pointLight2Ref={pointLight2Ref} pointLight3Ref={pointLight3Ref}></Lesson5>
            }
            {props.mode === 1 && props.srNo === 6 &&
              <Lesson6 key2={lessonPath} mode={props.mode} orbitControlRef={orbitControlRef} pointLight1Ref={pointLight1Ref} pointLight2Ref={pointLight2Ref} pointLight3Ref={pointLight3Ref}></Lesson6>
            }
            {props.mode === 11 &&
              <LessonComponent key2={lessonPath} mode={props.mode} orbitControlRef={orbitControlRef} pointLight1Ref={pointLight1Ref} pointLight2Ref={pointLight2Ref} pointLight3Ref={pointLight3Ref}></LessonComponent>
            }
            {props.mode === 3 &&
              <LessonComponent key2={lessonPath} mode={props.mode} orbitControlRef={orbitControlRef} pointLight1Ref={pointLight1Ref} pointLight2Ref={pointLight2Ref} pointLight3Ref={pointLight3Ref}></LessonComponent>
            }
          </Suspense>

        </Canvas>

      </div>

    )

  }

  return (
    <>
      {renderContent()}
    </>
  )

}


export default Canvas3D;
