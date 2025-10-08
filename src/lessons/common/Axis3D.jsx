import React, {forwardRef} from 'react';
import {Html } from '@react-three/drei';
import {MathJaxContext, MathJax} from 'better-react-mathjax'

import './Common.css';

/*=== 2D Arrow ===========================================================*/
/*=== Make arrow Line and arrow Head as 2 different geometries ... =======*/
/*=== ... since on scaling only the line should scale and not the head ===*/
/*========================================================================*/

const Axis3D = forwardRef((props,ref) => {

  const origin = (props.origin !== undefined) ? props.origin : [0,0,0];
  const length = (props.length !== undefined) ? props.length : 1;
  const radius = (props.radius !== undefined) ? props.radius : 0.05;
  const coneRadius = (props.coneRadius !== undefined) ? props.coneRadius : 0.15;
  const color = (props.color !== undefined) ? props.color : '#ff4d4d';  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const arrowLength = (props.arrowLength !== undefined) ? props.arrowLength : 0.2;
  const labels = (props.labels !== undefined) ? props.labels : ['X','Y','Z'];
  
  const transparent = (opacity < 1) ? true : null;  

  return (
    <>
      <group ref={ref} position={origin} visible={visible}>

        <mesh position={[length/2,0,0]} rotation-z={90*Math.PI/180}>
          <cylinderGeometry args={[radius, radius, length, 32]} ></cylinderGeometry>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        </mesh>
        <mesh position={[length,0,0]} rotation-z={-90*Math.PI/180} >
          <coneGeometry args={[coneRadius, arrowLength, 32]} />
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        </mesh>
        {labels[0] !== '' && visible &&
          <Html
            position={[length+0.5,0,0]}
            center={true}
            wrapperClass="label"
            style={{minWidth: 20, fontSize: 20, textAlign: 'center', background: '#b3d9ff'}}
          >
            <div>{<MathJaxContext><MathJax inline>{`\\( ${labels[0]} \\)`}</MathJax></MathJaxContext>}</div>
          </Html>
        }

        <mesh position={[0,length/2,0]}>
          <cylinderGeometry args={[radius, radius, length, 32]}></cylinderGeometry>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        </mesh>
        <mesh position={[0,length,0]} >
          <coneGeometry args={[coneRadius, arrowLength, 32]} />
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        </mesh>
        {labels[1] !== '' && visible &&
          <Html
            position={[0,length+0.5,0]}
            center={true}
            wrapperClass="label"
            style={{minWidth: 20, fontSize: 20, textAlign: 'center', background: '#b3d9ff'}}
          >
            <div>{<MathJaxContext><MathJax inline>{`\\( ${labels[1]} \\)`}</MathJax></MathJaxContext>}</div>
          </Html>
        }

        <mesh position={[0,0,length/2]} rotation-x={90*Math.PI/180}>
          <cylinderGeometry args={[radius, radius, length, 32]}></cylinderGeometry>
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        </mesh>
        <mesh position={[0,0,length]} rotation-x={90*Math.PI/180}>
          <coneGeometry args={[coneRadius, arrowLength, 32]} />
          <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        </mesh>
        {labels[2] !== '' && visible &&
          <Html
            position={[0,0,length+0.5]}
            center={true}
            wrapperClass="label"
            style={{minWidth: 20, fontSize: 20, textAlign: 'center', background: '#b3d9ff'}}
          >
            <div>{<MathJaxContext><MathJax inline>{`\\( ${labels[2]} \\)`}</MathJax></MathJaxContext>}</div>
          </Html>
        }

      </group>
    </>
  );
});

export default Axis3D;
