import React from 'react';
import {notesListJsx, notesHeaderJsx} from '../../../lessons/common/Utilities';

const notes = () => {
  return <div>
    {notesHeaderJsx('Collisions')}
    {notesListJsx([
    <>We've done head-on collision between curved surfaces and we've done 
      oblique collisions between a ball and a flat surface, such as the 
      floor. In this lesson, we will do oblique collisions between 2 curved 
      surfaces. We will restrict B to begin stationary.</>,
    <>If we just let ball A strike ball B, head-on, then A and B will continue 
      to move along the x-axis after collision. So now we will move ball 
      B away from the earlier head-on collision LOI. After A strikes B, you 
      can see that they now move in different directions. What we want to 
      learn in this lesson is how can we predict the velocities of A and 
      B after an oblique collision. </>,
    <>And in this whole exercise, we take the simple case where B is initially
      at rest. As A gets close to B, you can see the point of contact between 
      A and B. The line of impact is now a line joining the centers of A and 
      B and it will pass through the point of contact between A and B. So in 
      this case the x-axis coincides with the LOI. The LOI makes an angle of 
      &theta; with the initial velocity of ball A, which is horizontal. We will 
      work by resolving all vectors along the axes which is tilted by &theta; 
      as shown. And &theta; is the angle made by the LOI. We could actually 
      compute &theta; as we know 'h' and we know the hypotenuse, which is 
      R1 + R2 and this is when the two spheres are in contact.  </>,
    <>The initial velocity of the ball A is u horizontally. So its initial 
      x-velocity is ucos&theta; and its initial y-velocity is usin&theta;. 
      The initial velocity of ball B is 0. After impact, we will analyze 
      both the axes separately. Since there is no external force, momentum 
      will be preserved along both axes. </>,
    <>Momentum will be preserved along the x-axis. So we have mAuA + 0 = 
      mAvA + mBvB along the x-axis. Since ball B is initially stationary and 
      is struck along the LOI, B will move only along the LOI, but remember 
      this will be true only when B is initially stationary. Momentum will 
      also be conserved along the y-axis. So we have mAuA + 0 = mAvA + mBvB 
      along the y-axis. But along the y-axis, the initial and final velocities 
      of B will be 0. So from here we can see that the final velocity of A 
      perpendicular to the LOI will not change from its initial velocity.   </>,
    <>Also, along the x-axis, we can express the coefficient of restitution 
      as vB-vA/uA-uB. So we obtain another equation relating the final velocity 
      os A along the x-direction with the final velocity of B along the 
      x-direction. In the earlier problems, when B was a wall, we could say 
      that after impace the velocity of A was e*u but we cannot do that 
      when B is not fixed anymore. B may be stationary initially but is 
      not fixed like a wall.   </>,
    <>Taking this value from the 3rd equation and plugging it back into (1), 
      we get V,Bx and v,Ax in terms of the masses, 'e', &theta; and the 
      initial velocity of ball A. &alpha; is the angle made by the final 
      velocity of A with the horizontal and &beta; is the angle made by 
      the final velocity of B with the horizontal.   </>,
    <>As a special case of a head-on collision, we had seen that if two 
      masses are the same, and the collision is perfectly elastic, then 
      along the LOI, the two balls will simply exchange their velocities. 
      In this case along the LOI, A has an initial velocity of ucos&theta; 
      and B is at rest. After impact along the LOI, or the x-axis, A will 
      come to rest and B will move along the LOI with ucos&theta;. So B, 
      which is initially at rest will now move along the LOI. And A has no 
      velocity component along the LOI, and perpendicular to the LOI, it 
      will keep moving with its initial velocity, which is usin&theta;. So 
      A and B will move perpendicular to each other after impact. This is 
      only true if both have the same mass and the impact is perfectly 
      elastic. We had solved this in an earlier example but now we are 
      doing this just by reasoning. You can try the impact at different 
      values of 'h', and A and B will still be perpendicular.</>,
    <>A and B will move perpendicular after impact when the masses are 
      the same and collision is elastic. Now you can try changing 'e' 
      and checking out how A and B will move after impact. What would 
      happen if you set 'e' to 0. Will they stick and move as one? That 
      would happen only in head-on collisions. When e is 0, the displacement 
      of both A and B after impact would be identical along the LOI. When 
      the ball hit the floor of the balls moved together after collision, 
      that is what would happen. In this case also, that would hold true. 
      When e = 0, A and B will both have the same displacements after 
      collision along the LOI. But they will also have different velocities 
      perpendicular to the LOI and hence will not stick.</>,
    <>You can also check the velocities of ball A before and after impact. 
      The component perpendicular to the LOI remains the same and does not 
      change, regardless of changing the height or 'e'. But the component 
      along the LOI is impacted by changing 'e' and therefore the final 
      velocity of A will be impacted accordingly both in magnitude and 
      direction.</>,
    <>You can play around with different combinations of 'e', height and 
      the masses.</>,
])}

 </div>;
}

export default notes;

