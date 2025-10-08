import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>Let's find the time of flight of a projectile launched on an incline of 
        angle &beta; </>,
      <>We use the same procedure, that is we use the displacement equation of 
        motion, along the y-axis. The initial and final displacement values 
        are 0. The acceleration is g*cos(&beta;) along the y-axis</>,
      <>Using this we obtain the time of flight of the projectile. Let's use 
        this time of flight to compute the range.</>,
      <>Compare with a ball thrown up. </>
  ])}
    {listJsx([
      <>Now we will compute the range along the x-axis</>,
      <>This time we use the displacement equation of motion along the x-axis.</>,
      <>And we substitute the time of flight that was obtained earlier</>,
      <>With this we obtain the range. Let see another alternative approach</>,
  ])}
    {listJsx([
      <>We know the time of flight. Let's now imagine that the incline was 
        not present. The time of flight to the point does not change based on
        the presence of the incline.</>,
      <>Along the ground, the velocity of the projectile does not change. Let 
        R' be the range of the projectile parallel to the ground. We can obtain
        R' as v<sub>0</sub>cos(&alpha; + &beta;) * time of flight. Now there is 
        no acceleration along this axis.</>,
      <>Also the range that we want to compute is R, which is R'/cos(&beta;)  </>,
      <>Using this approach, we also get the same range</>,
  ])}
 </div>;
}

export default notes;

