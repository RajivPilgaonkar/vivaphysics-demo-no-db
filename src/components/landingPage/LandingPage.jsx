import React from 'react';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import WindowWidthTracker from '../common/WindowWidthTracker';
import { List, Table, Modal, Button, message } from 'antd';

import Header from '../common/Header';
import Quotes from './Quotes';
import Footer from '../common/Footer';

import { setParamValues } from '../../actions';
import { WEBPAGE_LANDING } from '../../actions/types';

function LandingPage() {

  /*=== scroll to the top of the page ===*/
  window.scrollTo(0, 0);  

  // Set the WebPage number
  const dispatch = useDispatch();
  dispatch(setParamValues({webPages_id: WEBPAGE_LANDING}));

  const _g_navigate = useNavigate();

  //**********************************************************/
  const handleAnim1Click = async () => {

    // Save into Redux Store
    dispatch(setParamValues({
      chapters_id: 1210,
      chapterDir: 'ForceMotion',
      lessons_id: 1210006,
      lessonCode: 'FM_006'
    }));

    _g_navigate('/LessonsVideo');    
  };

  //**********************************************************/
  const handleAnim2Click = async () => {

    // Save into Redux Store
    dispatch(setParamValues({
      chapters_id: 1210,
      chapterDir: 'ForceMotion',
      lessons_id: 1210007,
      lessonCode: 'FM_007'
    }));

    _g_navigate('/LessonsVideo');    
  };

  //**********************************************************/
  const handleAnim3Click = async () => {

    // Save into Redux Store
    dispatch(setParamValues({
      chapters_id: 1210,
      chapterDir: 'ForceMotion',
      lessons_id: 1210008,
      lessonCode: 'FM_008'
    }));

    _g_navigate('/LessonsVideo');    
  };

  //**********************************************************/
  const handleAnim4Click = async () => {

    // Save into Redux Store
    dispatch(setParamValues({
      chapters_id: 1210,
      chapterDir: 'ForceMotion',
      lessons_id: 1210009,
      lessonCode: 'FM_009'
    }));

    _g_navigate('/LessonsVideo');    
  };

  //**********************************************************/
  const handleAnim5Click = async () => {

    // Save into Redux Store
    dispatch(setParamValues({
      chapters_id: 1210,
      chapterDir: 'ForceMotion',
      lessons_id: 1210010,
      lessonCode: 'FM_010'
    }));

    _g_navigate('/LessonsVideo');    
  };

  //**********************************************************/
  const handleAnim6Click = async () => {

    // Save into Redux Store
    dispatch(setParamValues({
      chapters_id: 1210,
      chapterDir: 'ForceMotion',
      lessons_id: 1210011,
      lessonCode: 'FM_011'
    }));

    _g_navigate('/LessonsVideo');    
  };

  return (
    <>
      <Header homePage={true}/>
          <div style={{display: 'flex', flexDirection: 'row', justifyContent: 'center', gap: '16px'}}>
            <Button key="anim1" type="primary" onClick={handleAnim1Click}>Anim 1</Button>
            <Button key="anim2" type="primary" onClick={handleAnim2Click}>Anim 2</Button>
            <Button key="anim3" type="primary" onClick={handleAnim3Click}>Anim 3</Button>
            <Button key="anim4" type="primary" onClick={handleAnim4Click}>Anim 4</Button>
            <Button key="anim5" type="primary" onClick={handleAnim5Click}>Anim 5</Button>
            <Button key="anim6" type="primary" onClick={handleAnim6Click}>Anim 6</Button>
          </div>
 
      <Footer/>
      <WindowWidthTracker/>
    </>
  );

}

export default LandingPage;

