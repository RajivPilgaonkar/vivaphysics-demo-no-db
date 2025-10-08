import React, {forwardRef} from 'react';
import Label from './Label';

const Box = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const color = (props.color !== undefined) ? props.color : 'red';
  const size = (props.size !== undefined) ? props.size : [1,1,1];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : false;  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : [0,0,0];
  let labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  if (labelStyle === undefined) {
    labelStyle = {background: 'none'}
  }

  const transparent = (opacity < 1) ? true : null;

  return (
    <>
      <mesh ref={ref} visible={visible} position={position} scale={scale}>
        <boxGeometry args={size}/>
        <meshStandardMaterial color={color} opacity={opacity} transparent={transparent}/>
        {hasLabel &&
          <Label visible={visible} position={labelPosition} rTheta={labelRTheta} style={labelStyle} labelDiv={labelDiv}/>
        }
      </mesh>
    </>
  );
});

export default Box;
