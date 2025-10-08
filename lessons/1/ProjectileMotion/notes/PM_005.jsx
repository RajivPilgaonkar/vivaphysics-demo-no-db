import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>The initial velocity is resolved into v<sub>0x</sub> along 
        the x-axis and v<sub>0y</sub> along the y-axis</>,
      <>As the projectile gets into motion, v<sub>x</sub> remains contant,
        whereas v<sub>y</sub> keeps changing</> ,
      <>We want to find the net velocity, that is the resultant of 
        v<sub>x</sub> remains contant and v<sub>y</sub> as the projectile moves</> ,
  ])}
    {listJsx([
      <>We draw a parallelogram and the diagonal is the resultant velocity, v</>,
      <>The resultant vector, v, is tangential to the path at all times</>,
      <>We see that the resultant velocity also changes in magnitude and direction</>,
  ])}
    {listJsx([
      <>On the way up, the net velocity reduces and is the lowest at the top most point</>,
      <>On the way up, the net velocity increases</>,
      <>The net velocity is the same at the launch and landing points (provided they are at the same height)</>,
  ])}
    {listJsx([
      <>The magnitude of the net velocity is &radic;(v<sub>x</sub><sup>2</sup> + v<sub>y</sub><sup>2</sup>) </>,
      <>The direction of the net velocity is tan(v<sub>y</sub> / v<sub>x</sub>) </>,
    ])}
 </div>;
}

export default notes;

