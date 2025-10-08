import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>We now launch 2 projectiles, one up an incline and the other down the
        the same incline. The speed and angles of projection are the same.</>,
      <>In an earlier lesson, we had derived expressions for the time of flight 
        of a projectile, the range of a projectile and also the the max height 
        as measured from the plane of the incline.</>,
])}
    {listJsx([
      <>We begin with the time of flight. The time taken is identical.</>,
      <>The maximum height is also identical</>,
      <>But something seems strange about the range of the projectile. How is 
        that when the time of flight is the same, the range is not. Also, 
        when you compare the 2 trajectories, they seem quite different. Is 
        there something wrong here?</>,
  ])}
    {listJsx([
      <>If you look at the ball that is launched up the incline. It has 
        an x-component of velocity up the incline. But the acceleration due 
        to gravity is down the incline. So the accleration would make the 
        velocity lower and lower. And therefore the displacement of the 
        projectile would be lower</>,
      <>But the ball that is launched down the incline has x-component of 
        velocity down the incline. And the acceleration due to gravity is 
        also down the incline. So the accleration would make the 
        velocity higher and higher. And therefore the displacement of the 
        projectile would be greater</>,
])}
 </div>;
}

export default notes;

