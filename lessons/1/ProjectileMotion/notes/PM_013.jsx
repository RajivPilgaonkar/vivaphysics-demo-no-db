import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Numeric - 1')}
    {listJsx([
      <>We are given v<sub>0</sub> as 20m/s, &theta; as 60 deg. The projectile hits 
        a wall 25m away. At what height would it have hit the wall? </>,
      <>So we have to find the y-displacement, gven the  x-displacement</>,
      <>We will use the equation of the path of the projectile</>,
])}
    {listJsx([
      <>With a direct substitution, we obtain the height at which it strikes 
        the wall, 25m away, as 12.05m</>,
      <>But for this, we had to remember a rather complex looking formula </>,
      <>Let's solve it with a simpler formula involving range </>,
    ])}
    {listJsx([
      <>We multiply the 2nd expression of the RHS by sin(&theta;) in the 
        numerator and denominator</>,
      <>The range is v<sub>0</sub>^2*sin(2&theta;)/g</>,
      <>So now we get a more simplified equation relating y and x displacements 
        in terms of Range. </>,
    ])}
    {listJsx([
      <>The range is the x-displacement covered, when the projectile lands</>,
      <>So we compute the range using v<sub>0</sub> and &theta; as 34.64m </>,
      <>Now plug this range back into the equation to compute the y-displacement </>,
    ])}
    {listJsx([
      <>And we end up with the same y-displacement</>,
      <>So we have seen how to use the direct formula & the one with the range</>,
    ])}
 </div>;
}

export default notes;

