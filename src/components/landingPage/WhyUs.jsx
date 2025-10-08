import React from 'react';
import { Avatar } from 'antd';
import { useSelector } from 'react-redux';
import {smallScreenWidth} from '../../config/paths';
import WindowWidthTracker from '../common/WindowWidthTracker';

import './WhyUs.css';

function WhyUs () {

  const windowWidth = useSelector(state => state.dbParams.windowWidth);

  //**********************************************************/
  const contentBoxJsx = () => {

    let contentList = 
    [
      {key: 0, img: 'whyUsPage/whyUs_1.png', caption: 'Learn faster using animation and explore concepts visually.'},
      {key: 1, img: 'whyUsPage/whyUs_2.png', caption: 'Strengthen your fundamentals using interactive modules.'},
      {key: 2, img: 'whyUsPage/whyUs_3.png', caption: 'A unique product that engages both the teacher and the student.'},
    ];

    if (windowWidth < 700) {
      contentList = contentList.filter(rec => rec.key === 0);
    } else if (windowWidth < smallScreenWidth) {
      contentList = contentList.filter(rec => rec.key !== 2);
    }

    /*=== Construct the menu ===*/
    const contentJsx = contentList.map(rec => {

      return (
        <div key={rec.key} className='why-us-inner-content-box'>

          <div className='why-us-img-container'>
            <Avatar src={rec.img} style={{width: 160,height: 160,borderRadius: 90,background: '#F2F2F2'}}/>
          </div>

          <div className='why-us-caption-container'>
            {rec.caption}
          </div>

        </div>
      )
    });

    return contentJsx;

  }
  
  //**********************************************************/
  const renderContent = () => {
    
    return (
      <div className="why-us-outer-container">

        <div className="why-us-header">
          WHY US?
        </div>

        <div className="why-us-line">
          <hr style={{width: 64, height: 4, background: '#1CBEC1',borderRadius: '1px', border: 'none'}} />
        </div>

        <div className="why-us-outer-content-box">
          {contentBoxJsx()}
        </div>

        <WindowWidthTracker/>

      </div>
    )

  }

  return (
    <>
      {renderContent()}
    </>
  )

}


export default WhyUs;
