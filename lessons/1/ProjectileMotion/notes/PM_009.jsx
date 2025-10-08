import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Complementary Angles')}
    {listJsx([
      <>If we launch 2 balls with the same speed, one at 20 degrees and the 
        other at 70 degrees, they seem to have the same range, although they
        have different times of flight</>,
      <>We find similar pairs with (30,60) and (40,50) </>,
      <>In the range formula, it seems like sin(2*&theta;) = sin(2*(90-&theta;)) </>,
    ])}
    {listJsx([
      <>Choose any angle and watch the trajectories of complementary angle also </>,
      <>From the range formula, prove that sin(2*&theta;) = sin(2*(90-&theta;)) </>,
    ])}
 </div>;
}

export default notes;

