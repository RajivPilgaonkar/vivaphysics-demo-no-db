import React from 'react';
import { useSelector } from 'react-redux';
import {smallScreenWidth} from '../../config/paths';
import WindowWidthTracker from '../common/WindowWidthTracker';

import './Intro.css';

function Intro () {

  const windowWidth = useSelector(state => state.dbParams.windowWidth);
  
  //**********************************************************/
  const renderContent = () => {

    const flexDirection = (windowWidth < smallScreenWidth) ? 'column' : 'row';
    const height = (windowWidth < smallScreenWidth) ? 800 : 400;
    const maxHeight1 = (windowWidth < smallScreenWidth) ? 300 : null;
    const maxHeight2 = (windowWidth < smallScreenWidth) ? 400 : null;

    return (
      <div className="intro-outer-container" style={{flexDirection: flexDirection, height: height}}>
        <div className="intro-inner-container" style={{maxHeight: maxHeight1}}>
          <div className='intro-inner-main-title'>
            A new, fun way to learn Physics
          </div>
          <div className='intro-inner-sub-title'>
            Viva Physics brings to you an all new way of learning
            Physics concepts through animation & interaction.
            The lessons guide you using a step by step approach ,
            designed to bring concepts to life and make the whole
            experience of learning more enjoyable.
          </div>
        </div>
        <div className="intro-inner-container" style={{maxHeight: maxHeight2}}>
          <img className='intro-img' src={"landingPage/intro.png"} alt={"Intro Img"} />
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

export default Intro;
