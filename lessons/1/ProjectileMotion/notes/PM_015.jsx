import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Why does a projectile move in a curved trajectory')}
    {listJsx([
      <>Projectile fired with initial velocity v<sub>0</sub></>,
      <>Assuming no gravity, travels along straight line</>,
      <>Displacement equation along the y-axis as per Newtons Laws of Motion</> ,
      <>Display the positions at t=1 & t=2</> ,
  ])}
    {listJsx([
      <>Due to gravity, it follows a curved parabolic path</>,
      <>Display positions of projectile at t=1 and t=2 along curved path</>,
      <>X-displacements identical, y-displacements change due to gravity</>,
  ])}
    {listJsx([
      <>Display the difference between the no-gravity position and actual position</>,
      <>The difference is 1/2 * g * t<sup>2</sup></>,
      <>The difference increases with increasing t</>,
  ])}
 </div>;
}

export default notes;

