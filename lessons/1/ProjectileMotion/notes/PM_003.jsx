import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>The initial velocity is resolved into v<sub>0x</sub> along 
        the x-axis and v<sub>0y</sub> along the y-axis</>,
      <>In this lesson our interest lies only in the x-axis. So we will 
        ignore anything that happens along the y-axis</>,
    ])}
    {listJsx([
      <>Along the x-axis, we will list out the velocity and the acceleration.</>,
      <>There is no acceleration along the x-axis</>,
      <>Now we apply Newton's motion equations to compute the velocity 
        along the x-axis at any time</>,
  ])}
    {listJsx([
      <>v<sub>x</sub> is v<sub>0x</sub> + a<sub>x</sub> * t </>,
      <>a<sub>x</sub> is 0, so v<sub>x</sub> is always v<sub>0x</sub>
        throughout the journey</>,
      <>The x-velocity remains the same and does not change</>,
  ])}
    {listJsx([
      <>Roll a cart at a constant speed of v<sub>0x</sub></>,
      <>Ball and cart move together along the x-axis</>,
      <>Also look at the top view </>,
  ])}
 </div>;
}

export default notes;

