import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>Let's find the max height of a projectile as measured from 
        the plane of the incline </>,
      <>This point is different from the max height when there is no incline</>,
      <>This heigt is measured perpendicular to the plane of the incline</>,
  ])}
    {listJsx([
      <>We use the axis which is tilted to the angle of incline</>,
      <>At the highest point in its flight, the y-component of velocity 
        is 0. Using the 3rd equation of motion along the y-axis, we get
        the value of H, the max displacement perpendicular to the 
        plane of the incline</>,
      <>We would also like to find the time to the maximum height</>
  ])}
    {listJsx([
      <>It is clear that the path of the projectile is not symmetric about
        point B</>,
      <>We'll use the 1st equation of motion and take advantage of the 
        fact that the y-component of the final velocity is 0, at B. 
        </>,
      <>The time obtained happens to be exactly half of that of the time 
        to land on the incline, although the path is not symmetric about B</>,
      <>But it is not half the range, as in the case of a horizontal surface</>
  ])}
    {listJsx([
      <>Also mark point C, the center of the ball as it touches the incline</>,
      <>If a ball is rolled along the ground with a uniform speed, it will 
        take the same time from start to 'perpendicular from B', as it 
        would from 'perpendicular from B' to 'perpendicular from C' </>,
  ])}
 </div>;
}

export default notes;

