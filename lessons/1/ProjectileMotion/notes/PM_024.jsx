import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>A projectile is launched at an angle of 60 degrees with a speed of 
        v<sub>0</sub>. It lands on a wall of height 'h'. At the time that 
        it lands, it makes an angle of 30 degrees with the horizontal </>,
      <>We have to find the relationship between v<sub>0</sub> and h</>,
    ])}
    {listJsx([
      <>During the flight, there is one entity that does not change and 
        that is the x-component of the velocity.</>,
      <>v<sub>0</sub>cos(60) = vcos(30) and solving we get the relationship
        between the initial and final velocities</>,
  ])}
    {listJsx([
      <>The projectile lands at a height h, so the final displacement is h. 
        Using the equations of motion, we get v<sub>0</sub> = sqrt(3gh)</>,
  ])}
    {listJsx([
      <>To find the time of flight, we again use the laws of motion. The 
        final velocity is negative, and that is very important. What would 
        happen if instead you considered the final velocity  to be positive </>,
  ])}
    {listJsx([
      <>To find how far the wall is from the launch point, simply multiply 
        v<sub>0</sub>cos(60) by the time of flight </>,
      <>To find the height of the tower, plug x into the equation of the 
        parabola as the distance from the wall, and obtain y as the height. </>,
])}
 </div>;
}

export default notes;

