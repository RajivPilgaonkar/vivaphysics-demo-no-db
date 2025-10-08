import React from 'react';
import {notesListJsx, notesHeaderJsx} from '../../../lessons/common/Utilities';

const notes = () => {
  return <div>
    {notesHeaderJsx('Collisions')}
    {notesListJsx([
    <>We'va already discussed what happens when a ball hits the floor at 
      a certain angle or what we call as an oblique collision. This time we 
      will add one more parameter, which is the angle of the incline. So we 
      are going to rotate the floor and see what changes when a ball strikes 
      not a horizontal surface, but an inclined surface.</>,
    <>The line of impact will now not always be vertical. It will be 
      perpendicular to the surface. When the surface tilts or we have an 
      incline, the line of imact will also tilt accordingly. The line of 
      motion is the line along which the ball travels and when the line of 
      motion does not coincide with the line of impact, we have an oblique 
      collision.</>, 
    <>When we tilt the floor or the surface that the ball strikes, we also 
      tilt the axis in the same manner. So the x-axis will always lie along 
      the incline and the y-axis will be perpendicular to the incline. So 
      when the ball strikes the incline at an angle of &alpha; and with a 
      velocity of u, usin&alpha; will be the component along the surface 
      and ucos&alpha; will be the component perpendicular to the surface. 
      This is the velocity at the instant just before the impact.</>, 
    <>When e = 1, or we have a fully elastic collision, the path of the 
      ball will be a mirror image about the line of impact. You have to 
      just imageine as though the whole steup at incline angle &theta; = 0 
      is now rotated. </>, 
    <>The moment we have a coefficient of restitution less than 1, you can 
      see that the path on the RHS of the collision is not a mirror image of 
      the path on the LHS of the collision. So how do we predict the path of 
      the ball after collision when the collision is no longer fully elastic. </>,
    <>Let's just consider the 'x' component of the velocity. If the 'x' 
      component of the velocity just before collision is 'ux', then after 
      collision the component does not undergo change as it is parallel to 
      the surface and there is no impact as such along that direction. Don't 
      confuse this with acceleration down a slope as we are talking about the 
      instantaneous velocities just before and just after impact. If the 
      'y' component of the velocity before collision is 'uy', then after 
      collision, that component strikes the surface head-on and therefore its 
      velocity after collision will be e*uy. So while the x-component does not 
      change, the y-component reduces as e is reduced. </>,
    <>The final velocity is a vector sum of the components of vx and vy. So 
      when 'e' is less than 1, you can see that after collision, it does not 
      head off at the same incident angle.   </>,
    <>You just have to image the scenario when the surface is horizontal and 
      then tilt the entire figure. The working remains exactly the same. You 
      can turn on the label and see the results by changing the coefficient 
      of restitution and the angle of the incline. You will realize that 
      nothing changes by changing the angle of inclination, except the 
      absolute path of the ball.  </>,
    <>Also, check the case out where the coefficient of restitution is 0. 
      There it will continue to have a 'x' component of velocity but the 
      y-component of velocity will be 0. So it would end up moving along 
      the surface. </>,
])}

 </div>;
}

export default notes;

