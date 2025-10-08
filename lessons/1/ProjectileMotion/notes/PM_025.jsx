import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>A projectile is launched from the base of an incline. The angle of the 
        incline is &beta; and the angle of launch wrt incline plane is 
        &alpha;</>,
      <>We will learn how to compute the time of flight, the range and the 
        maximum height attained by the projectile.</>,
      <>The procedure to compute these remains the same. And we will use the 
        same equations of motion along the X axis and Y axis.</>,
      <>But there are 2 differences from the earlier approach.</>
    ])}
    {listJsx([
      <>We will tilt the axes such that the X axis lies along the plane 
        of the incline, and the Y axis is perpendicular to the plane 
        of the incline.</>,
      <>But we will use the same equations of motion along these rotated 
        axes.</>,
  ])}
    {listJsx([
      <>Because the axes was rotated, we will now have a component of 
        gravity along each axis. </>,
      <>So the component of gravity along the x-axis will no longer be 0 </>,
])}
 </div>;
}

export default notes;

