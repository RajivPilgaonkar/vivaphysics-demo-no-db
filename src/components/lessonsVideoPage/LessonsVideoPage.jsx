import React from 'react';
import { useDispatch } from 'react-redux';

import Header from '../common/Header';
import BreadCrumb from '../common/BreadCrumb';
import LessonsVideo from '../lessonsVideoPage/LessonsVideo';
import { setParamValues } from '../../actions';
import { WEBPAGE_LESSONS_VIDEO } from '../../actions/types';

function LessonsVideoPage() {

  /*=== scroll to the top of the page ===*/
  window.scrollTo(0, 0);  

  // Set the WebPage number
  const dispatch = useDispatch();
  dispatch(setParamValues({webPages_id: WEBPAGE_LESSONS_VIDEO}));

  return (
    <>
      <Header/>
      <BreadCrumb breadCrumbType={2}/>
      <LessonsVideo/>
    </>
  );

}

export default LessonsVideoPage;
