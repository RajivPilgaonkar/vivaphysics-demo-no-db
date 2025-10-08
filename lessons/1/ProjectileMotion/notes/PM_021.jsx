import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>Does the equation of the projectile where we define y in terms of x, hold
        when a projectile is fired from a tower. </>,
      <>The first equation holds true, all the way through the trajectory, above
        and below the horizontal reference line through the launch point</>,
    ])}
    {listJsx([
      <>You have to be very careful when applying the 2nd equation, when the 
        launch and the landing levels are different. The Range refers to the 
        range as if the langing was at the same level, not the entire range 
        of the projectile. </>,
      <>The time of flight increases and therefore we cannot use the actual
        range, and the range in the formula is based on the time of flight
        as if it would get back to the same horizontal position</>,
      <>So if applying this formula, compute the range as if the projectile 
        was landing back to the same horizontal location. So be very careful 
        with this.</>,
    ])}
    {listJsx([
      <>The third form of the equation also holds true, all the way through 
        the trajectory</>,
      <>Let's go through a numeric problem</>,
  ])}
    {listJsx([
      <>We are given the launch speed and the launch angle. We have to find 
        the vertical displacement of the projectile, when the horizontal 
        displacement is 30m</>,
      <>Let's make a substitution into the 1st form of the equation and we obtain 
        the vertical displacment y as -3.6m</>,
      <>The minus sign means that when the x-displacment is 30m, the y-displacement 
        is below the horizontal reference line though the launch point</>,
      <>You could to solve this using the 2 other forms of the equations, and 
        you should end up with the same answers</>,
  ])}
 </div>;
}

export default notes;

