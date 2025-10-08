import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Range of a Porjectile')}
    {listJsx([
      <>Launch a projectile and focus on the x-displacement. The x-displacement 
        from the launch point to the landing point is the range of the projectile</>,
      <>To obtain the range of a projectile, focus on the x-component of the 
        initial velocity, v<sub>0x</sub>, which has a magnitude v<sub>0</sub>cos(&theta;)</>,
      <>And we know that this magnitude of v<sub>0</sub>cos(&theta;) does not change 
        during the flight as there is no acceleration along the x-axis. This was 
        proved in the cart experiment</>,
      <>Use Newton's equations of motion aloing the x-axis, we have 
        x - x<sub>0</sub> = v<sub>0</sub>cos(&theta;)t + 1/2*a<sub>x</sub>t<sup>2</sup>
        and acceleration is 0. We obtain the time t from the previous lesson, which 
        is 2v<sub>0</sub>y/g</>,
  ])}
    {listJsx([
      <>The range of the projectile is the x-displacement from the launch point 
        to the landing point</>,
      <>Substituting the time, we get the range as v<sub>0</sub>^2*sin(2&theta;)/g</>,
  ])}
    {listJsx([
      <>We are given that v is 20m/s and &theta; is 60 degrees. 
        We have the find the range of the projectile</>,
      <>The range is v<sub>0</sub>^2*sin(2&theta;)/g, which is 34.64m</>,
  ])}
 </div>;
}

export default notes;

