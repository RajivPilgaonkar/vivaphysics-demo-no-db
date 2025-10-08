import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>In this lesson, we want to find the max displacement of the projectile 
        in its flight, about the y-axis. So we want to find the max height</>,
      <>The trajectory is symmetric and the max displacement occurs at the mid point</>,
      <>At this top most point in the flight, the y-velocity is 0</>,
    ])}
    {listJsx([
      <>We will use only the y-axis to solve this</>,
      <>This is for a given initial velocity, so v<sub>0</sub> and &theta; are fixed</>,
      <>We'll use Newton's equations of motion to solve this taking 
        advantage of the fact that the velocity of the top most point is 0</>,
      <>We will move only half the trajectory from the start point to the        
        top most point. The initial displacment is 0 and the final displacement is H</>,
      <>The initial velocity is v<sub>0</sub>sin(&theta;) and the final velocity is 0</>,
      <>From the formula, it is quite clear that for a fixed speed, when you launch 
        a projectile at 90 degrees, it will go the highest</>,
      <>Also, a ball thrown vertically upwards, rises to a height of v<sub>0</sub><sup>2</sup>/2g
        When the ball is launched at an angle, all we do is substitute 
        v<sub>0</sub>sin(&theta;) for v<sub>0</sub></>,
      <>It is the y-component which is responsible for the maximum height. The 
        greater the y-component, the greater the maximum height </>,
])}
    {listJsx([
      <>We are given that v is 20m/s and &theta; is 60 degrees. 
        We have the find the maximum height to which the projectile rises</>,
      <>The max height is v<sub>0</sub><sup>2</sup>sin(&theta;)<sup>2</sup>/2g</>,
      <>We obtain the maximum height as 15m </>,
  ])}
 </div>;
}

export default notes;

