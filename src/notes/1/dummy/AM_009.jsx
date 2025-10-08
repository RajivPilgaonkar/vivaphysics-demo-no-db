import React from 'react';
import {notesListJsx, notesHeaderJsx} from '../../../lessons/common/Utilities';

const notes = () => {
  return <div>
    {notesHeaderJsx('Angular Momentum')}
    {notesListJsx([
    <>A man stands on a circular platform that is free to rotate. The man 
      holds dumbells in either arm. A sudden jerk which creates a torque 
      is given to the platform and it starts rotating with the man. The 
      torque just starts the rotation and does not act on the platform as 
      it rotates. The man extends his arms to an outstretched position and 
      the MOI of the system doubles as the dumbells move away from the 
      center. We can see that the rotation speed slows down. We are asked to 
      find the new KE as a fraction of the earlier KE when the arms were 
      close to the body. The initial KE will be 0.5*I*&omega;^2. </>,
    <>Here you can see conservation of angular momentum in action. When the 
      masses are close to the body, the speed of rotation is faster than 
      when the masses are held in an outstretched arms position. Why is 
      it that we are given that the MOI increases after the arms are placed 
      in an outstretched position? Since the mass distribution is now moving 
      away from the center, it wll cause the MOI to increase and we are given 
      that it doubles in that position. </>,
    <>In the absence of any external torque, the angular momentum will be 
      conserved even as the MOI increases as the arms are outstretched. 
      The angular momentum is I*&omega; so we have the initial I*&omega; = 
      to the final I*&omega;. And since I doubles in the final case, the 
      final &omega; will be half the initial &omega;.  </>,
    <>The initial KE is 0.5*I*&omega;^2. The final KE will be with the final 
      I and &omega;_f, which 0.5*2I*&omega;_f^2. With this, we get the 
      final KE as 1/2 the intitial KE. </>,
    <>Just to understand how the angular momentum works. The angular 
      momentum will be the angualr momentum of the platform PLUS the 
      angular momentum of the man PLUS the angular momentum of the 2 
      point masses or dumbells. The platform and man can be considered 
      as rigid bodies spinning about the y-axis and therefore using the 
      RH rule we will get the angular momentum pointing upwards. For 
      both the point masses as well, the r x p acts upwards. So you 
      can see that the entire angular momentum points upwards.</>,
])}

 </div>;
}

export default notes;

