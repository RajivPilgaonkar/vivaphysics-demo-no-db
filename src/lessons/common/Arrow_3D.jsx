import React, {forwardRef, useMemo} from 'react';
import Label from './Label';

import './Common.css';

/*=== 2D Arrow ===========================================================*/
/*=== Make arrow Line and arrow Head as 2 different geometries ... =======*/
/*=== ... since on scaling only the line should scale and not the head ===*/
/*========================================================================*/

const Arrow_3D = forwardRef((props,ref) => {

  const origin = (props.origin !== undefined) ? props.origin : [0,0,0];
  const length = (props.length !== undefined) ? props.length : 1;
  const radius = (props.radius !== undefined) ? props.radius : 0.05;
  const coneRadius = (props.coneRadius !== undefined) ? props.coneRadius : 0.15;
  const color = (props.color !== undefined) ? props.color : '#ff4d4d';  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const coneHeight = (props.coneHeight !== undefined) ? props.coneHeight : 0.2;
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;
  
  const transparent = (opacity < 1) ? true : null;  

  //const cylinderLength = length - coneHeight;

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : undefined;
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  //const rTheta = (hasLabel) ? [labelRTheta[0],labelRTheta[1],0] : {};

  const cylinderLength = useMemo(() => length - coneHeight, [length, coneHeight]);

  const rTheta = useMemo(() => {
    return (hasLabel && labelRTheta) ? [labelRTheta[0], labelRTheta[1], 0] : [0, 0, 0];
  }, [hasLabel, labelRTheta]);  

  return (
    <>
      <group ref={ref} position={origin} visible={visible}>

        {cylinderLength > 0 && 
          <>
            <mesh position={[0,cylinderLength/2,0]} >
              <cylinderGeometry args={[radius, radius, cylinderLength, 32]} ></cylinderGeometry>
              <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
            </mesh>
            <mesh position={[0,cylinderLength,0]} >
              <coneGeometry args={[coneRadius, coneHeight, 32]} />
              <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
              {hasLabel &&
                <Label visible={visible} ref={labelRef} position={labelPosition} rTheta={rTheta} style={labelStyle} labelDiv={labelDiv} />
              }
            </mesh>
          </>

        }

      </group>
    </>
  );
});

export default Arrow_3D;
