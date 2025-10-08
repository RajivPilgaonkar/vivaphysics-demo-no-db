import React, { useEffect, useState } from 'react';

import './Quote.css';

function Quote () {

  const [currentIndex, setCurrentIndex] = useState(0);  

  const clist = 
  [
    {key: 0, caption: 'A truly magical experience teaching physics and yet keeping the students attentive through the lecture'},
    {key: 1, caption: 'A very effective way to learn quickly and retain the concepts'},
    {key: 2, caption: 'Comfortable and clean layout. Simple to use and to the point'},
    {key: 3, caption: 'Concepts, proofs and solved problems. Serves as a great learning guide at home.'},
    {key: 4, caption: 'Suddenly the classroom has become a lot more energetic'},
    {key: 5, caption: 'The interactive features are awesome. As a teacher, I spend more quality time with the students in the classroom'},
    {key: 6, caption: 'A step by step approach and covering every little detail at the same time'},
    {key: 7, caption: 'A refreshing approach away from hour long monotonous videos. Short and engaging lessons'},
    {key: 8, caption: 'Takes a great deal of heart to put content of this scale together without compromise'},
    {key: 9, caption: 'Pre-drawn figures to scale, which adjust automatically as I change the parameters'},
    {key: 10, caption: 'This is a huge paradigm shift when it comes to teaching a difficult subject like Physics'},
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex(prevIndex => (prevIndex + 1) % clist.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);  
  
  //**********************************************************/
  const renderContent = () => {

    return (
      <div className="quote-outer-container">

        <div className="quote-header">
          WHAT ARE OTHERS SAYING ABOUT US?
        </div>

        <div className="quote-line">
          <hr style={{width: 64, height: 4, background: '#1CBEC1',borderRadius: '1px', border: 'none'}} />
        </div>

        <div className="quote-carousel">
          <h2 className="quote-carousel-text">"{clist[currentIndex].caption}"</h2>
        </div>

      </div>
    )

  }

  return (
    <>
      {renderContent()}
    </>
  )

}


export default Quote;
