import React from 'react';
import {notesListJsx, notesHeaderJsx} from '../../../lessons/common/Utilities';

const notes = () => {
  return <div>
    {notesHeaderJsx('Angular Momentum')}
    {notesListJsx([
    <>A particle rotates uniformly in a circular path. Let's find 
      the angular momentum of the particle about the center of the 
      circle. </>,
    <>To find the angular momentum, we need to find what is the 
      position vector 'r' and what is the momentum, p. The position 
      vector is obtained by joining the point about which we want 
      to compute the angular momentum, which in this case is the center 
      of the circle. The momentum will be mass*velocity. And the velocity 
      will be tangential to the rim of the circle. And the momentum will 
      have the same direction as the velocity. And when the particle 
      moves in a circle, the position vector will always be perpendicular 
      to the momentum, so the position vector will be the same as the 
      moment arm.   </>,
    <>To obtain the angular momentum, we take the cross product of 
      r and p. By joining the tails of the 2 vectors and taking the 
      smaller angle to rotate from r to p, we find that it is ACW from 
      the top, and therefore the angular momentum will point to the 
      top. Or we can take the help of the right hand to do this. It 
      does not matter what position you rotate the particle to, the 
      movement from r to p will always be ACW and therefore the thumb
      will point to the top.</>,
    <>What if we spin it the opposite way? The position vector or the 
      moment arm remains the same, but the momentum direction will 
      now change and will be the opposite. So when we join the tails 
      of the vectors and take the cross product by moving in the 
      smallest angle from r to p, we find that it points downwards. 
      Or you could use the hand as a guide. </>,
    <>With the center of the circle, we saw that the angular momentum 
      vector does not change in magnitude or direction as long as 
      &omega; is constant regardless of the position. But what if 
      we move the point about which we measure the angular momentum 
      to a position vertically above the circle. </>,
    <>Now check how r changes. p remains the same. How will L change? 
      In the plane of r and p, r and p are still perpendicular to 
      each other. If you turn on the 'plane', you will see that L is 
      now perpendicular to the plane formed by r and p. So L is 
      always perpendicular to the plane of r and p. And you can see 
      that while L remains the same in magnitude at any point in the 
      path, its direction keeps changing. So while at the center, the 
      angular momentum did not change in magnitude or direction, any 
      point along that axis other than the center, will result in the 
      direction changing.</>,
    <>Just one more interesting fact, which will come up in the lessons 
      to follow. Although 'r' increases as we move the point upwards, 
      rsin&theta; remains the same as it is the radius, R. If we take the 
      cross product of rsin&theta; x p, or R x p we get the component of 
      the angular momentum which points in the direction of the axis of 
      rotation, or we can say it is the component of L parallel to the 
      axis of rotation. And since R and p make an angle of 90 deg, this 
      component of L will always be mvR, regardless of where the point 
      is located. That means that although the total angular momentum 
      increases by increasing r (since the angular momentum will have 
      an x-component too), the component parallel to the axis will 
      remain the same regardless of the position of the point of 
      observation.  </>,

])}

 </div>;
}

export default notes;

