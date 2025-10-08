import React, {forwardRef} from 'react';
import Arrow2D from './Arrow2D';

import './Common.css';

/*=== 2D Arrow ===========================================================*/
/*=== Make arrow Line and arrow Head as 2 different geometries ... =======*/
/*=== ... since on scaling only the line should scale and not the head ===*/
/*========================================================================*/

const Axis2D = forwardRef((props,ref) => {

  const origin = (props.origin !== undefined) ? props.origin : [0,0,0];
  const length = (props.length !== undefined) ? props.length : [1,1];
  const theta = (props.theta !== undefined) ? props.theta : 0;
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const color = (props.color !== undefined) ? props.color : 'red';  
  const hasLabel = (props.hasLabel !== undefined) ? props.hasLabel : [false,false];  
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const visible = (props.visible !== undefined) ? props.visible : true;

  const labelPosition = (props.labelPosition !== undefined) ? props.labelPosition : undefined;
  const labelRTheta = (props.labelRTheta !== undefined) ? props.labelRTheta : undefined;
  const labelStyle = (props.labelStyle !== undefined) ? props.labelStyle : undefined;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : undefined;

  const lPosition1 = (labelPosition !== undefined && labelPosition[0] !== undefined) ? [labelPosition[0][0],labelPosition[0][1],0] : {};
  const lPosition2 = (labelPosition !== undefined && labelPosition[1] !== undefined) ? [labelPosition[1][0],labelPosition[1][1],0] : {};

  const rTheta1 = (hasLabel[0] !== undefined && hasLabel[0]) ? [labelRTheta[0][0],labelRTheta[0][1],0] : {};
  const rTheta2 = (hasLabel[1] !== undefined && hasLabel[0]) ? [labelRTheta[1][0],labelRTheta[1][1],0] : {};

  const lStyle1 = (labelStyle !== undefined && labelStyle[0] !== undefined) ? [labelStyle[0][0],labelStyle[0][1],0] : {};
  const lStyle2 = (labelStyle !== undefined && labelStyle[1] !== undefined) ? [labelStyle[1][0],labelStyle[1][1],0] : {};
  
  return (
    <>
      <group ref={ref} position={origin} rotation-z={theta*Math.PI/180} visible={visible}>
        <Arrow2D origin={[0,0,0]} length={length[0]} scale={scale} color={color} theta={0} hasLabel={hasLabel[0]} labelPosition={lPosition1} labelRTheta={rTheta1} labelStyle={lStyle1} labelDiv={labelDiv !== undefined ? labelDiv[0] : null} opacity={opacity} visible={visible} > </Arrow2D>
        <Arrow2D origin={[0,0,0]} length={length[1]} scale={scale} color={color} theta={90} hasLabel={hasLabel[1]} labelPosition={lPosition2} labelRTheta={rTheta2} labelStyle={lStyle2} labelDiv={labelDiv !== undefined ? labelDiv[1] : null} opacity={opacity} visible={visible}> </Arrow2D>
      </group>
    </>
  );
});

export default Axis2D;
