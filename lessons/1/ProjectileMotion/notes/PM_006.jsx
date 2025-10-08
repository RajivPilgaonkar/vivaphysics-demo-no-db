import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>A ball thrown up with a velocity of v<sub>0</sub> vertically, 
        lands back on the ground. Its initial y-displacement is 0, since it
        is on the ground</>,
      <>It's final displacement is also 0 since it lands back on the ground</>,
      <>We will take advantage of that to find the time taken</>,
    ])}
    {listJsx([
      <>Now the same is done for a projectile, which is launched at a 
        velocity of v<sub>0</sub> at an angle &theta;</>,
      <>Here again, the initial and final displacements are 0</>,
      <>We get the time of flight as 2v<sub>0</sub>sin(&theta;)/g</>,
  ])}
    {listJsx([
      <>We are given that v is 20m/s and &theta; is 60 degrees. 
        We have the find the time of flight</>,
      <>The time of flight is 2v<sub>0</sub>sin(&theta;)/g</>,
      <>We obtain the time of flight as approx. 3.5s </>,
  ])}
 </div>;
}

export default notes;

