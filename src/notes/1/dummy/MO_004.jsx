import React from 'react';
import {notesListJsx, notesHeaderJsx} from '../../../lessons/common/Utilities';

const notes = () => {
  return <div>
    {notesHeaderJsx('Linear Momentum')}
    {notesListJsx([
    <>We have a man standing at the edge of a cart. The man will try to 
      move across to the other end of the cart. There is friction between 
      the man and the cart, otherwise the man will not be able to move 
      forward. But the floor on which the cart rests, is frictionless. 
      We have set certain theories leading to this lesson and we will make 
      use of them here. </>,
    <>Let's focus on only the x-axis and not worry about the y-axis as all 
      the action will be along the x-axis. So we could treat this as a 
      two-mass system or a two-particle system. Let's also assume that the 
      man weighs more than the cart. Then we know that the COM along the 
      x-direction will be somewhere between the man and the center of the 
      cart but closer to the man as he is heavier. </>,
    <>Now let's identify the system that we want to work with. It will 
      include the man and the cart. But it will not include the ground. 
      Since the ground is frictionless, there is no external force acting 
      on the system along the x-direction. Therefore we know for a fact 
      that the acceleration of the COM along the x-direction would be 0. 
      Which would mean that the COM would have a constant velocity. But the 
      man and the cart are stationary to begin with. And we know the location 
      of the COM. And we know therefore that it would remain stationary 
      even if elements within the system move.   </>,
    <>The vertical dotted lines represent the initial positions of the man and 
      the cart. When the man tries to walk towards the right, he pushes the cart 
      to the left, that is behind him as he walks. By Newton's third law, 
      the cart would give the man an equal and opposite push which would 
      move the man forward. These forces are treated as internal forces 
      within the system. And we have learnt that internal forces will have 
      no bearing on the COM. It will continue to remain stationary.  </>,
    <>Now look at the 2 mass system and the COM. As the man moves towards 
      the right, and if the COM is stationary, how will the mass of the 
      cart behave? It would have to move to the left. If the cart moves to 
      the right or does not move at all, the COM will move to the right 
      but we know that the COM will remain stationary.  </>,
    <>So now we see that as the man moves forward, the cart moves 
      backward thereby maintaing the same position of the COM. So you 
      can see that while the individual masses move, the COM remains 
      stationary. When the man reaches the mid point of the cart, the 
      masses of the man and cart meet at the COM.  </>,
    <>We have repeatedly use the COM formula in the earlier chapter, which 
      is xCom = mAxA + mBxB / (mA+mB). Here A is M, the man and B is C, the 
      cart. We had also derived another formula for that change in COM in 
      terms of the change in the mass positions. For this problem, this one 
      is more useful. But it can be derived rather easily.   </>,
    <>You have to understand this very carefully. The change in position of 
      the man, &Delta;x<sub>M</sub> is measured from the man's original position 
      and not from an axis. It represents how much our eye sees the change 
      that is from the ground frame of reference. The same holds true for the 
      cart.   </>,
    <>There is also another way to measure the displacement of the man. And 
      that is relative to the cart. So let's say we have a dog standing on 
      the cart and next to the man. And the dog is there just for you to 
      understand this from the perspective of the cart, so really we should 
      consider this dog as massless otherwise we would have to restructure the 
      COm equation. And while the man moves forward, the dog remains in the 
      same position, that is at the edge of the cart. The position of the 
      man wrt the cart is measured from the edge of the cart. It is how the 
      dog, who remains stationary wrt the cart, sees the man.   </>,
    <>So assume that the cart length is 4m. So the tree is also 4m away. If 
      the man walks to the other edge of the cart, does he cover 4m? As he 
      moves forward, the cart simultaneously moves behind and the man reaches 
      the edge of the cart. But he does not reach the tree so he definitely 
      walks less than 4m. And therefore from the ground frame of reference, 
      he walks &Delta;x<sub>M</sub> which is less than 4m. However, from the 
      dog's perspective, he would have walked 4m since both he and the dog 
      were together, but are now separated by 4m. And you can see that 
      &Delta;x<sub>M/C</sub> = &Delta;x<sub>M</sub> - &Delta;x<sub>C</sub>, 
      where &Delta;x<sub>C</sub> is negative as it points in the opposite 
      direction of the x-axis. Another way of putting this is the amount the 
      man moves in the ground frame of reference is the amount he has moved 
      wrt the cart (positive) PLUS how much the cart has moved (negative). </>,
    <>Let's do a small numeric problem where the masses of the man and cart 
      are 40kg and 20kg respectively. The man walks 1m to the right in the 
      ground frame of reference. Substituting into the formula, we get 
      &Delta;x<sub>C</sub> as -2, which means the cart moves 2m to the LEFT 
      when the man moves 1m to the RIGHT.  </>,
    <>The other way of framing the same problem is to say that the displacement 
      of the man wrt the cart is 3m, that is x<sub>M,C</sub>, which as we know 
      is x<sub>M</sub>-x<sub>C</sub>. Using the same formula and getting all 
      variables in terms of x<sub>C</sub>, we get &Delta;x<sub>C</sub> as -2, 
      which means the cart moves 2m to the LEFT when the man moves 1m to the 
      RIGHT. So now you have both perspectives. </>,
    <>You may encounter numeric problems with a man walking in a boat or some 
      such similar situations. You will solve it exactly the same way since 
      there would be no horizontal external force. Just that the cart is 
      substituted by the boat and the ground by water. Or you might have 
      situations on men standing on a plank kep on frictionless ice. </>,
    <>In this same situation, let's say the man jumps up. Can we apply the 
      same logic along the y-axis and say that the COM will remain stationary?
      No, along the y-axis it you examin the bounday of the system, due to the 
      weight of the cart, the ground would apply a normal force on the cart. 
      This will be treated as an external force within our system. So the 
      COM will move even though initially the system is at rest. </>,
])}

 </div>;
}

export default notes;

