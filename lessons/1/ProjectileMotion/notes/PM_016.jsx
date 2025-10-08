import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('The Shooting Experiment')}
    {listJsx([
      <>Ball fired with initial velocity v<sub>0</sub> at a can. No gravity</>,
      <>Ball is shot aiming at the center of the can</>,
      <>Ball travels in a straight line and hits the can</>,
      <>Now what would happen if we are on the surface of the earth, that is gravity is present</> ,
  ])}
    {listJsx([
      <>Due to gravity, it follows a curved parabolic path</>,
      <>Aim for the center of the can and fire the ball. 
        Can is released at exactly the same instance</>,
      <>Ball seems to meet with the can. Is this a fluke?</>,
      <>Try with different velocities</>,
  ])}
    {listJsx([
      <>Explanation using the explanation that the vertical displacement would 
        be 1/2 * g * t<sup>2</sup></>,
      <>The difference increases with increasing t</>,
  ])}
 </div>;
}

export default notes;

