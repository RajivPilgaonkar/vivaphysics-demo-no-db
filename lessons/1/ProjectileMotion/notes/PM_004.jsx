import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>The initial velocity is resolved into v<sub>0x</sub> along 
        the x-axis and v<sub>0y</sub> along the y-axis</>,
      <>In this lesson our interest lies only in the y-axis. So we will 
        ignore anything that happens along the x-axis</>,
    ])}
    {listJsx([
      <>Along the y-axis, we will list out the velocity and the acceleration.</>,
      <>Gravity is a the only acceleration along the y-axis</>,
      <>So the ball should slow down on its way up and speed on its way down</>,
      <>Now we apply Newton's motion equations to compute the velocity 
        along the y-axis at any time</>,
  ])}
    {listJsx([
      <>v<sub>y</sub> is v<sub>0y</sub> + a<sub>y</sub> * t </>,
      <>a<sub>y</sub> is -g, so v<sub>y</sub> is v<sub>0y</sub> - g<sub>y</sub> * t</>,
      <>The y-velocity changes in magnitude and direction </>,
  ])}
    {listJsx([
      <>Throw another ball with an initial velocity of v<sub>0y</sub> upwards</>,
      <>Both the balls move together along the y-axis</>,
  ])}
 </div>;
}

export default notes;

