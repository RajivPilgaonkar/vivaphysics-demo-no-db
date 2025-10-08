import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>This time we launch a projectile from a tower, but horizontally. That 
        would mean theta will be 0 </>,
      <>When we launch a projectile horizontally with a velocity of v<sub>0</sub>,
        the x-component of the initial velocity would also be v<sub>0</sub> as theta is 0, 
        and the y-component of the initial velocity would be 0</>,
      <>Let's begin by computing the time of flight</>
    ])}
    {listJsx([
      <>For the time of flight, we would use the Equations of Motion along the 
        y-axis. Here the initial y-displacement is 0, and the final y-displacement 
        is -h. The initial y-velocity is 0.</>,
      <>This gives us the time t as sqrt(2h/g). Does this look familiar?</>,
      <>A ball that is released from a height h takes the same time to land 
        as a ball that is pushed horizontally from a height h</>,
      <>That would mean that regardless of the horizontal velocity of the ball, 
        the ball would take the same time to land, independent of the horizontal 
        speed </>,
      <>Example of a parcel dropped from a plane.</>
  ])}
    {listJsx([
      <>Would the equation of the path of the projectile hold for a case 
        like this. Yes, the only difference from launching it from a 
        tower, is the in this case theta is 0.</>,
      <>You can see as the velocity is changed, the shape changes but 
        the equation holds for all x and y along the path</>,
  ])}
    {listJsx([
      <>Since we have the time of flight, we can compute the range of the 
        projectile. The range is the x-component of the intial velocity * 
        the time of flight, since the x-component remains constant </>,
  ])}
 </div>;
}

export default notes;

