import React, {forwardRef, memo, useMemo} from 'react';
import {Html } from '@react-three/drei';

import './Common.css';

// Memoized label content
const MemoizedLabelContent = memo(({ labelDiv }) => {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: 16, padding: 5 }}>
      {labelDiv}
    </div>
  );
});  

const Label = forwardRef((props,ref) => {

  const position = useMemo(() => {
    if (props.rTheta) {
      return [
        props.rTheta[0] * Math.cos(props.rTheta[1] * Math.PI / 180),
        props.rTheta[0] * Math.sin(props.rTheta[1] * Math.PI / 180),
        props.rTheta[2]
      ];
    }
    let position = (props.position !== undefined) ? props.position : null;
    return position;
  }, [props.rTheta, props.position]);

  const center = (props.center !== undefined) ? props.center : true;
  let style = (props.style !== undefined) ? props.style : null;
  const labelDiv = (props.labelDiv !== undefined) ? props.labelDiv : <></>;
  const visible = (props.visible !== undefined) ? props.visible : true;

  const v_display = (!visible) ? 'none' : 'block';
  style = {...(style || {}), display: v_display}

/*
      {visible && 
        <Html
          ref={ref}
          position={position}
          center={center}
          wrapperClass="label"
          style={style}
        >
          <MemoizedLabelContent labelDiv={labelDiv} />          
        </Html>
      }

*/  
  
  return (
    <>
        <Html
          ref={ref}
          position={position}
          center={center}
          wrapperClass="label"
          style={style}
        >
          <MemoizedLabelContent labelDiv={labelDiv} />          
        </Html>
    </>
  );
});

export default Label;
