import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>A projectile is fired up an incline with an angle &alpha; wrt tht incline. 
        When it lands on the incline, it lands perpendicular to the incline. 
        If the angle of the incline is &beta;, what is the relation between 
        &alpha; and &beta; </>,
  ])}
    {listJsx([
      <>Let's look at velocity vectors (wrt the incline axis)</>,
      <>When the ball strikes the plane of the incline at an angle of 90 degrees, 
        it would mean that the velocity vector will be perpendicular to the 
        plane of the incline.</>,
      <>The x-component of the velocity vector would be 0, at the point at 
        which the ball strikes the incline. The entire velocity would be the 
        y-component</>,
      <>Along the x-axis, we could write v = v<sub>0</sub>cos(&alpha;) - gt, 
        and we obtain the time of flight</>,
])}
    {listJsx([
      <>We could also take advantage of the fact that the initial and final 
        y-displacement is 0</>,
      <>Substituting the time of flight into this equation, we obtain 
        2tan(&alpha;) = cot(&beta;) as the condition in which the ball 
        will strike the incline perpendicularly.</>,
  ])}
    {listJsx([
      <>This is possible only when fired up the incline. If fired downwards, 
        vx can never be 0 as the acceleration along the x-axis will be 
        in the same direction as the velocity.</>,
  ])}
 </div>;
}

export default notes;

