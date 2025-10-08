import React, { forwardRef} from 'react';
import {easings } from '@react-spring/three';
import { useSpring as useSpringWeb, animated as animatedWeb } from '@react-spring/web';
import {MathJax} from 'better-react-mathjax'
import { useSelector } from 'react-redux';

const FormulaDiv = forwardRef((props, ref) => {  

  let formula = useSelector(state => state.dbParams.formula);
  formula = (formula === undefined) ? `\\( E = mc^2 * \\textcolor{blue}\\alpha_n \\)` : formula;

  const fromOpacity = (props.fromOpacity === undefined) ? 0 : props.fromOpacity;
  const toOpacity = (props.toOpacity === undefined) ? 1 : props.toOpacity;
  const fromTop = (props.fromTop === undefined) ? 0 : props.fromTop;
  const toTop = (props.toTop === undefined) ? 10 : props.toTop;
  const fromRotateZ = (props.fromRotateZ === undefined) ? 0 : props.fromRotateZ;
  const toRotateZ = (props.toRotateZ === undefined) ? 0 : props.toRotateZ;

  const animate = (props.animate === undefined) ? true : props.animate;
  const easing = (props.easing === undefined) ? easings.easeInSine : props.easing;
  const duration = (props.duration === undefined) ? 2000 : props.duration;

  const width = (props.width === undefined) ? 500 : props.width;
  const height = (props.height === undefined) ? 200 : props.height;

  const background = (props.background === undefined) ? null : props.background;
  const color = (props.color === undefined) ? 'white' : props.color;
  const fontSize = (props.fontSize === undefined) ? 24 : props.fontSize;

  const styles = (animate) ? useSpringWeb({
    from: { opacity: fromOpacity, top: fromTop, rotateZ: fromRotateZ },
    to: { opacity: toOpacity, top: toTop, rotateZ: toRotateZ },
    config: { duration: duration, easing: easing }, 
  }) : {};    

  return (
   <animatedWeb.div ref={ref} style={{...styles, position: 'absolute', left: 10, width: width, height: height, zIndex: 10, background: background}}>
      <h2 style={{color: color, fontSize: fontSize}}><MathJax>{formula}</MathJax></h2>
    </animatedWeb.div>
  )

});

export default FormulaDiv;
