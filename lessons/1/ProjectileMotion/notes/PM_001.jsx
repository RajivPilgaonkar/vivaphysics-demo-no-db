import React from 'react';
import {listJsx, headerJsx} from './Utilities';

const notes = () => {
  return <div>
    {headerJsx('Projectile Motion')}
    {listJsx([
      <>A ball thrown vertically upwards - slows down on the way up, 
        temporarily halts, speeds up on the way down.</>,
      <>The speed with which it hits the ground, is the same at the 
        speed at which it is thrown upwards. Only the direction changes.</>,
      <>This is rectilinear motion.</>,
    ])}
    {listJsx([
      <>When a ball is thrown at an angle with the ground, it does not
        move in straight lines.</>,
      <>You may have seen that in sports such as football or basketball.</>,
    ])}
    {listJsx([
      <>The trajectory takes a parabolic shape. And we will see why that 
        happens in the later lessons.</>,
      <>This is motion is 2D.</>,
    ])}
    {listJsx([
      <>We throw a ball with a certain velocity, at a certain angle. In 
        this lesson, we will study how far the ball will go, how high it 
        will go, its velocity along the trajectory. Also we will be able 
        to predict where the ball would be after a certain time t.</>,
    ])}
    {listJsx([
      <>The velocity and the angle of launch will determine the shape
        of the trajectory.</>,
      <>If launched at the same angle with a different velocity</>,
      <>If launched at the same velocity with a different angle</>,
    ])}
 </div>;
}

export default notes;

