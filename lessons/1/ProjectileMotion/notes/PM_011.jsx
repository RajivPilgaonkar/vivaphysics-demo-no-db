import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>Two projectiles are launch with different speeds and different launch angles</>,
      <>We notice that they rise to the same height</>,
      <>From the height formula, this is possible only if 
        v<sub>0</sub>sin(&theta;) = v<sub>02</sub>sin(&theta;2), in other words
        the y-components of the 2 launch velocities should be the same</>,
    ])}
    {listJsx([
      <>If 2 projectiles rise to the same height, their flight timings would 
        also be the same</>,
      <>From the time of flight formula, is is also clear that if y-components 
        of the 2 launch velocities are the same, they will have the same flight time</>,
      <>So we could also say that if 2 projectiles have the same flight time, 
        they would rise to the same height</>,
    ])}
 </div>;
}

export default notes;

