import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Equation of a Projectile')}
    {listJsx([
      <>Now we flip the previous problem a bit. Let's say we are given v<sub>0</sub> as 20m/s, 
        And we are given that the projectile strikes the wall 25m away at a 
        height of 12.05m. We are asked to find the angle of launch, theta </>,
      <>Now, if we look at the direct formula, it seems pretty hard to obtain 
        theta from here</>,
      <>So we will use the variant of the formula that we had derived, so our 
        only unknown will be tan(&theta;)</>,
      <>We plug in the given values and we have to solve for tan(&theta;). This is 
        a quadratic equation and we should expect 2 values of tan(&theta;) </>,
])}
    {listJsx([
      <>So solving, we get 2 values of tan(&theta;) and therefore 2 values of &theta; </>,
      <>So is the solution incorrect? Why should we get 2 values of theta for the same speed</>
    ])}
    {listJsx([
      <>Lets animate the launch of both the balls and check where they 
        strike the wall</>,
      <>You can see that with the same speed, but with different angles, 
        it is quite possible that the trajectories can intersect. To get
        to the intersection point (where it strikes the wall), 
        we could use either angle of launch.</>,
    ])}
 </div>;
}

export default notes;

