import React, {forwardRef} from 'react';
import { extend } from '@react-three/fiber';
import { MeshLineGeometry, MeshLineMaterial } from 'meshline'
import Label from './Label';

// Extend the R3F THREE namespace with the imported classes
extend({ MeshLineGeometry, MeshLineMaterial })

const LineDashed = forwardRef((props,ref) => {

  const origin = (props.origin !== undefined) ? props.origin : [0,0,0];
  const points = (props.points !== undefined) ? props.points : [[0,0,0],[1,0,0]];
  const color = (props.color !== undefined) ? props.color : 'red';
  const lineWidth = (props.lineWidth !== undefined) ? props.lineWidth : 0.02;
  const dashArray = (props.dashArray !== undefined) ? props.dashArray : 0.04;
  const dashRatio = (props.dashRatio !== undefined) ? props.dashRatio : 0.8;
  const angle = (props.angle !== undefined) ? props.angle : 0;
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const visible = (props.visible !== undefined) ? props.visible : true;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;
  const labelRef = (props.labelRef !== undefined) ? props.labelRef : null;

  // Define the points for the line
  // Define the points for the line as a flat array
  const linePoints = new Float32Array(points.flat());

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : [0.5,10,0];
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const transparent = (opacity !== 1) ? true : null;

  return (
    <>
      <group ref={ref} rotation-z={angle*Math.PI/180} position={origin} scale={scale} visible={visible}>
        <mesh >
          <meshLineGeometry points={linePoints} />  
          <meshLineMaterial lineWidth={lineWidth} color={color} dashArray={dashArray} dashRatio={dashRatio} opacity={opacity} transparent={transparent}/>        
          {hasLabel &&
            <Label visible={visible} ref={labelRef} position={labelPosition} rTheta={labelRTheta} style={labelStyle} labelDiv={labelDiv} />
          }
        </mesh>      
      </group>
    </>
  );
});

export default LineDashed;
