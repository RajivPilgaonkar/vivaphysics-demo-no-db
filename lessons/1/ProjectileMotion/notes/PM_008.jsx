import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Max Range of Projectile')}
    {listJsx([
      <>We have worked out the range for a projectile launch. Now we need to 
        find out the furthest we could launch a projectile, give a fixed 
        launch speed</>,
      <>We begin with 20 degrees, then move on to 25, 35, 45, 55, 65</>,
      <>We find that the projectile goes furthest using 45</>,
      <>In the range formula, sin(2*&theta;) has to be maximum, so 2*&theta;
        should be 90 degrees and &theta; would be 45 degrees</>,
    ])}
    {listJsx([
      <>Have a reference trajectory for 45 degrees and using the parameters,
        change the angle of launch to compare the trajectories</>,
    ])}
 </div>;
}

export default notes;

