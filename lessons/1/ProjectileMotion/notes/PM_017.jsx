import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>A cart rolls with a ball on it. If the velocity of the cart is 
        v<sub>cart</sub>, then the velocity of the ball also must be 
        equal to the velocity of the cart</>,
      <>Now we perform an experiment in which we will thrust the ball 
        VERTICALLY upwards (spring force)</>,
    ])}
    {listJsx([
      <>The ball when launched vertically, lands back on the cart, at the 
        same point as the launch</>,
      <>Is this just a coincidence? What would happen if you launch it 
        with higher or lower speeds</>,
      <>The cart still travels at the same uniform speed, but the trajectory
        seems to get adjusted such that the ball always lands on the cart</>,
  ])}
    {listJsx([
      <>Now let's check out what really makes this happen. If the cart was 
        stationary, and we were launching it vertically, its path or 
        trajectory would have just been vertical. But now we are firing it 
        vertically upwards from a moving cart. So its launch velocity is 
        the resultant of v<sub>0y</sub> and v<sub>cart</sub> and therefore 
        it travels in a parabolic path, almost giving the impression that 
        we have launched it with a speed of v<sub>0</sub> </>,
      <>v<sub>x</sub> is always v<sub>cart</sub> throughout the journey, as 
        there is no horizontal acceleration</>,
      <>The x-velocity remains the same and does not change making the ball 
        and cart move together along the x-axis</>,
      <>Throw a ball VERTICALLY when a train is travelling with a CONSTANT 
        VELOCITY, it lands back into your hand</>,
])}
    {listJsx([
      <>Now fire the ball at an angle other than 90 degrees, or vertical</>,
      <>Draw a figure to explain that v<sub>x</sub> is now of v<sub>0</sub>cos(&theta;)
        + v<sub>cart</sub></>,
      <>So the ball ends up moving faster that the cart along the x-axis</>,
      <>The ball lands at the same point only if it is launched VERTICALLY & 
        the cart is moving with a CONSTANT VELOCITY </>,
  ])}
 </div>;
}

export default notes;

