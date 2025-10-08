import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>A projectile is launched from a tower, but this time in the downward 
        direction.  </>,
      <>We have to compute the time of flight</>,
      <>The difference between launching it downwards and launching it 
        horizontally. When you launch it downwards, it would have a 
        y-component of the initial velocity, which will make it travel 
        faster than a ball which is released from the same height</>,
      <>Theta is now negative</>
    ])}
    {listJsx([
      <>For the time of flight, we would use the Equations of Motion along the 
        y-axis. Here the initial y-displacement is 0, and the final y-displacement 
        is -h. The initial y-velocity is v<sub>0</sub>sin(&theta;), which is 
        negative</>,
      <>The time of flight is 0.83s and this is less than that of a ball 
        that is released from the same height</>,
  ])}
    {listJsx([
      <>The range is obtained as the x-component of the intiial velocity times 
        the time of flight.</>,
  ])}
    {listJsx([
      <>The projectile equation is valid also for downward projection, all 
        through the path. </>,
  ])}
 </div>;
}

export default notes;

