import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>We launch a projectile downwards with an angle &alpha;. At the same 
        moment, we release another ball down the incline. And they happen to 
        meet, just as the projectile lands on the incline</>,
      <>We have to find the angle alpha.</>,
      <>If the two meet along the incline, then their x-displacements must be 
        identical when they meet. So let's use the equations of motion on both</>
])}
    {listJsx([
      <>For the projectile that is launched at an angle &alpha;, we write the 
        equation of motion for displacement along the plane of the incline.  </>,
      <>The initial velocity is v<sub>0</sub>cos(&alpha;) and the acceleration
        along the incline is gsin(&beta;)</>,
      <>Now let's do the same for the ball which rolls down the incline</>
])}
    {listJsx([
      <>For this ball, the initial velocity is 0, and the acceleration is 
        gsin(&beta;)</>,
      <>Now these are the x-displacements for both should be identical if 
        they meet along the incline, which is the x-axis</>
])}
    {listJsx([
      <>Comparing the two, we find that the angle &alpha; should be 90<sup>o</sup></>,
      <>This holds true for all velocities, provided the launched projectile 
        lands back on the incline</>,
      <>Similar to the cart experiment, where the ball always landed on the cart</>,
      <>The ball being rolled should be released form rest. The ball being launched
        should be launched perpendicular to the plane of the incline</>
])}
 </div>;
}

export default notes;

