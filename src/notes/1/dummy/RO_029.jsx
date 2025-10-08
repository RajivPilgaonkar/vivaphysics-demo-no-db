import React from 'react';
import {notesListJsx, notesHeaderJsx} from '../../../lessons/common/Utilities';

const notes = () => {
  return <div>
    {notesHeaderJsx('Work Energy')}
    {notesListJsx([
      <>In this lesson we are going to discuss an important concept 
        regarding the MOI of a thin or laminar square plate. It is 
        not very intuitive and the graphics in this case will help 
        you understand the concept. </>,
      <>Let's say we have a laminar square plate and each side is L.
        Then we have seen that the MOI about the z-axis is ML^2/12. 
        But what would be the MOI about the x and y-axis? Since this 
        is a laminar plate and the 3 axes join together at the 
        center and the x & y axes will be lying on the plate, we could 
        apply the perpendicular axis theorem. </>,
      <>So I_z = I_x + I_y. It is clear that for a square I_x and I_y 
        would be identical and therefore the I_x and I_y would be 
        half of I_z.  </>,
      <>Now we we rotate the x-axis to the 45 degree position, and you 
        can see that simultaneously, the y-axis also rotates such that 
        it is perpendicular to the x-axis. And from the mass distribution 
        around the 2 axes, it is clear that the difficulty in rotation 
        would be the same across both axes. So again I_x = Iy and their 
        sum should equal to I_z. So both I_x and I_y would be half of 
        I_z. This means that whether the axes were in the original 
        position or in the rotated position, the level of difficulty in 
        rotation surprisingly remains the same although the mass 
        distribution appears different. This is not very intuitive. </>,
      <>Now let's try something different. Let's rotate the axes to some 
        angle between 0 and 45. Can we say that I_x = I_y? Just looking 
        at the distribution, they appear different. But let's turn the 
        shading on. You will realize that the shaded portion in both is 
        identical and has just been rotated by a different angle. And so 
        is the unshaded portion. So again the level of difficulty in 
        rotating this along I_X and I_Y is identical. This means I_X 
        = I_Y. And by the perpendicular axis theorem, their sum should 
        equal to I_Z. And therefore I_X and I_Y will be I_Z/2. </>,
      <>So regardless of the rotation of the axes, I_X and I_Y are 
        identical and they never change with the different orientation.
        But this is true only for a laminar square plate. If we took a 
        rectangular plate instead, this would not be true.</>,
])}
 </div>;
}

export default notes;

