import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>We've seen a ball projected with a velocity of v<sub>0</sub> at 
        an angle with the ground has a parabolic trajectory</>,
      <>v<sub>0</sub> is fixed and does not change. It is the initial velocity</>,
    ])}
    {listJsx([
      <>Now we take the velocity of the ball as it travels through 
        the parabolic path.</>,
      <>It is variable and its direction keeps changing. The velocity 
        vector is always tangential to the motion</>,
      <>At the top of its flight, the velocity vector is horizontal</>,
  ])}
    {listJsx([
      <>The angle made by the velocity vector with the horizontal 
        is also variable. At the top of its flight the angle is 0</>,
      <>This is motion is 2D.</>,
    ])}
    {listJsx([
      <>This motion seems complex, but can be simplified</>,
      <>The way to simplify and analyze the motion, is to 
        resolve the initial velocity.</>,
      <>Then we will solve along each axis using Newton's equations.</>,
  ])}
 </div>;
}

export default notes;

