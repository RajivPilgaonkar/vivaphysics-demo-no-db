import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>A ball is launched from a height of 10.5m with a velocity of 18m/s and 
        at an angle of 60<sup>o</sup>. It lands back on the ground from an Initialize
        height of 10.5m</>,
      <>we have to find the time of flight</>,
    ])}
    {listJsx([
      <>For the time of flight, we can apply the Equations of Motion along the 
        y-axis. So y - y<sub>0</sub> = v<sub>0</sub>sin(&theta;)t - 0.5gt<sup>2</sup> </>,
      <>We start with the axis at the launch point. The final displacement is 
        -10.5, since it lies below the axis. </>,
      <>We obtain the time of flight as 3.7s. This is the time for the entire 
        flight. Next let's obtain the velocity of the ball when it lands.</>,
    ])}
    {listJsx([
      <>For the x-velocity, we can apply Equations Laws of Motion along the 
        x-axis. So v<sub>x</sub> = v<sub>0</sub>cos(&theta;) + a<sub>x</sub>t </>,
      <>There is no acceleration along the x-axis, so this is simply the 
        x-component of v<sub>0</sub>cos(&theta;)</>,
      <>Here again, the x-component of velocity does not change throughout the flight</>,
    ])}
    {listJsx([
      <>For the y-velocity, we can apply Equations Laws of Motion along the 
        y-axis. So v<sub>y</sub> = v<sub>0</sub>sin(&theta;) - gt </>,
      <>We obtain the v component of velocity when the projectile lands.</>,
      <>The y-component of velocity keeps changing in magnitude & direction  
        throughout the flight</>,
    ])}
    {listJsx([
      <>To obtain the resultant velocity, we take the sqrt of the squares 
        of the magnitudes of the x and y compenents of velocities, as the 
        projectile lands of the ground.</>,
    ])}
 </div>;
}

export default notes;

