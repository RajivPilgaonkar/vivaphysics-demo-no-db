import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>We now want to find the angle &alpha; for which the range along 
        the incline is the maximum</>,
      <>When we launched a projectile from the ground, and it landed back 
        on the ground, the angle of launch for the maximum range was 45<sup>o</sup></>,
  ])}
    {listJsx([
      <>The red trajectory displays the trajectory for the maximum range
        case.</>,
      <>The angle of launch, alpha, should be 45 - &beta;/2</>,
      <>The angle of launch wrt the ground would be &alpha; + &beta;</>,
      <>If &beta; is 25<sup>o</sup>, alpha would be 45 - 25/2 = 32.5<sup>o</sup></>,
      <>By hiding the incline, we can show that maximum trajectories along 
        the ground need not coincide with the maximum trajectories along 
        the plane of the incline</>,
  ])}
    {listJsx([
      <>The projectile could also be launched in the downward direction. Now 
        the angle &alpha;, for the maximum range would be 45 + &beta;/2</>,
      <>So up the incline and down the incline, the angle &alpha; is not 
        the same in order to get the maximum range.</>,
      <>More on down the inclines in a later lesson</>,
  ])}
    {listJsx([
      <>The angle for the max range can be obtained by taking the 
        derivative of the range with respect to &alpha; and then 
        setting it to 0.</>,
  ])}
 </div>;
}

export default notes;

