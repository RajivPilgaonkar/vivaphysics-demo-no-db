import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>One ball is launched from the ground and another from a tower</>,
      <>Both are aligned along the y-axis, so they have the same x-coordinate</>,
    ])}
    {listJsx([
      <>Up to the point when the lower ball lands, the 2 trajectories are 
        the same, except one is higher</>,
      <>The ball that was launched from the tower, stays in flight longer</>,
      <>Therefore, its range will be larger, since range is v<sub>0x</sub>
        * the flight time</>,
      <>The max height of the ball launched from the tower will obviously be 
        higher since it is launched from a height</>,
    ])}
 </div>;
}

export default notes;

