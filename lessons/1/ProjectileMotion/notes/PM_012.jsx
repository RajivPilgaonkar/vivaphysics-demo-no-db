import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Equation of a Projectile')}
    {listJsx([
      <>We know how to obtain the x & y displacements wrt time</>,
      <>But we need an equation to relate the y-displacement in terms of the x-displacement</>,
      <>Use Newton's equations of motion along the x-axis, we have 
        x = v<sub>0</sub>cos(&theta;)t </>,
      <> And along the y-axis, we have
        y = v<sub>0</sub>sin(&theta;)t - 1/2*gt<sup>2</sup></>,
      <>We can take time from the 1st equation and substitute it into the 2nd equation </>,
])}
    {listJsx([
      <>We can take time from the 1st equation and substitute it into the 2nd equation </>,
      <>We now can predict the value of y, for a given value of x </>,
      <>But this equation can be a little hard to remember </>,
    ])}
    {listJsx([
      <>We multiply the 2nd expression of the RHS by sin(&theta;) in the 
        numerator and denominator</>,
      <>The range is v<sub>0</sub>^2*sin(2&theta;)/g</>,
      <>So now we get a more simplified equation relating y and x displacements 
        in terms of Range. </>,
    ])}
    {listJsx([
      <>In some numeric problems, you may have to solve for the angle theta. In 
        that case using both these equations is quite hard</>,
      <>We move cos(&theta;) to the numerator to get the expression in terms
        of sec(&theta;), and then relate sec(&theta;) with tan(&theta;) so 
        we can solve the quadratic for tan(&theta;) to obtain &theta;</>,
    ])}
 </div>;
}

export default notes;

