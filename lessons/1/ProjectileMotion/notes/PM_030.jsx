import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>In all the previous cases, we launched a projectile up an incline. What 
        would change if we launch it down an incline?</>,
      <>When we launch a projectile up an incline, we are making an acute angle 
        with the x-axis (along the incline). But when we want to launch it 
        down the incline, that angle would be obtuse.  </>,
      <>All the equations we obtained in the earlier would still be valid for 
        obtuse angles. </>,
])}
    {listJsx([
      <>The problem, however, is that in this case for convenience, we want to 
        refer to the acute angle as &alpha;. Therefore the obtuse angle will 
        be 180-&alpha; </>,
      <>So in all our earlier equations up the incline, we will substitute 
        180-&alpha; for &alpha;</>,
  ])}
    {listJsx([
      <>We begin with the time of flight. We substitute 180-&alpha; for &alpha;.
        Now sin(180-&alpha;) = sin(&alpha;) and we obtain the time of flight.</>,
      <>It is identical to the time of flight, when a projectile is fired up 
        an incline</>,
      <>So up the incline and down the incline, for the same angle &alpha;, we 
        have the same time of flight. </>,
])}
    {listJsx([
      <>We the range, we do the same. We substitute 180-&alpha; for &alpha;. </>,
      <>Now sin(180-&alpha;) = sin(&alpha;)</>,
      <>(180-&alpha;) will be obtuse as &alpha; is acute. Also, adding 
        &beta; will keep it obtuse. When we take the cos() of an obtuse 
        angle. And that will be negative. So the range will be negative. </>,
      <> This means that from the origin, we are mesuring it in the -ve 
        x-direction. Difficult to compare the range up the incline and 
        down the incline from here, but we will do that in the next lesson.</>
  ])}
    {listJsx([
      <>For the maximum height from the plane of the incline, again we 
        substitute 180-&alpha; for &alpha; </>,
      <>Now sin(180-&alpha;) = sin(&alpha;)</>,
      <>So we end up with the same height, up the incline and down the incline </>,
  ])}
 </div>;
}

export default notes;

