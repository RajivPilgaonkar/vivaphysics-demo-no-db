import React, {useRef, forwardRef} from 'react';
import {Html } from '@react-three/drei';
import { useSpring, animated } from '@react-spring/web';

import './Common.css';

const Caption = forwardRef((props,ref) => {

  const position = (props.position) || [0,3,0];
  const center = (props.center) || true;
  const style = (props.style) || null;
  const labelDiv = (props.labelDiv) || [<></>];
  const minWidth = (props.minWidth) || null;

  const headerDiv = (props.headerDiv) || <></>;

  /*=====================================================================*/
  const headerDivJsx = () => {

    return (
      <>
        {props.headerDiv &&
          <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: 16, padding: 5}}>{headerDiv}</div>
        }
      </>
    );

  }

  /*=====================================================================*/
  const captionsDivJsx = () => {

    return (
      <>
        <div style={{display: 'flex', flexDirection: 'column', minWidth: minWidth}}>
          <ul>
            {captionsDivItemsJsx()}
          </ul>
        </div>
      </>
    );

  }

  /*=====================================================================*/
  const captionsDivItemsJsx = () => {

    return (
      labelDiv.map((rec,idx) => {
        const ref = useRef();

        // Define a spring animation that scales the div
        const [props, api] = useSpring(() => ({
          scale: 1,
          color: '#000000', 
        })); 

        return (
          <div key={idx}>
            <animated.div 
              ref={ref}
              style={{
                padding: 5, 
                transform: props.scale.to(s => `scale(${s})`),
                color: props.color,
              }}
              onMouseEnter={() => api.start({ scale: 1.1, color: '#0000b3' })}
              onMouseLeave={() => api.start({ scale: 1, color: '#000000' })}              
            >
              {rec}
            </animated.div>
          </div>
        )
      })  
    )
  }

  return (
    <>
      <Html
        ref={ref}
        position={position}
        center={center}
        wrapperClass="label"
        style={style}
      >
        {headerDivJsx()}
        {captionsDivJsx()}
      </Html>
    </>

    
  );
});

export default Caption;
