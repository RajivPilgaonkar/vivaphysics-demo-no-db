import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>This is a continuation of the previous lesson. In the previous lesson, 
        we obtained the time of flight as 3.7s. Now we have to find the range 
        of the projectile.</>,
      <>We cannot use the earlier formula for range, as that is applicable only
        when the projectile lands back to the same level as the launch point</>,
    ])}
    {listJsx([
      <>Now range is the x-component of the initial velocity times the time of 
        flight. </>,
      <>Remember, for range we cannot use the previous formula that we had derived. 
        Now the projectile has a greater time of flight and therefore the range
        increases, as compared to when it landed back to the same level as 
        the launch point</>,
    ])}
    {listJsx([
      <>For the x-velocity, we can apply Equations Laws of Motion along the 
        x-axis. So v<sub>x</sub> = v<sub>0</sub>cos(&theta;) + a<sub>x</sub>t </>,
      <>There is no acceleration along the x-axis, so this is simply the 
        x-component of v<sub>0</sub>cos(&theta;)</>,
      <>Here again, the x-component of velocity does not change throughout the flight</>,
    ])}
    {listJsx([
      <>Now we need to compute the maximum height from the ground, that the 
        projectile reaches, during its flight. It is no longer at the mid-point 
        of the trajectory</>,
      <>It occurs at the highest point in the trajectory. And what is special about
        the highest point in the trajectory? The y-component of velocity is 0 at 
        the highest point. So let's take advantage of that and apply the 
        Equatations of Motion along the y-axis</>,
      <>So along the y-axis we have v<sub>y</sub> = v<sub>0</sub>sin(&theta;) - gt, 
        and v<sub>y</sub> is 0, so we obtain t as 1.56s. It takes 1.56s for the 
        projectile to get to the top most point in flight. Using this we will find 
        the y-displacement at this time</>,
      <>The final displacement is the height H, the initial displacement is 0. 
        From here, we obtain the height as 12.15m. But this is the maximum height 
        from the launch point. To get the maximum height from the ground, we have 
        to add the height of the launch point from the ground.</>
    ])}
 </div>;
}

export default notes;

