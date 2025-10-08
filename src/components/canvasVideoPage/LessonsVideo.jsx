import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Button, message, Radio } from 'antd';
import { dbGetRecordRaw, setParamValues} from '../../actions';
import { lessonPhpPath, screenHeight, HEADER_HEIGHT, BREADCRUMB_HEIGHT } from '../../config/paths';
import {displaySkeleton} from '../common/CommonFunctions';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';

import './LessonsVideo.css';

// Antd Stuff
const RadioButton = Radio.Button;
const RadioGroup = Radio.Group;  
const TITLE_HEIGHT = 30;
const BOTTOM_GAP = 3;

let compVar = {};

function LessonsVideo () {

  const [renderToggle, setRenderToggle] = useState(false);  
  const [initDataFetched, setInitDataFetched] = useState(false);  

  const _g_users_id = useSelector(state => state.dbUsers.users_id);
  const _g_userGroups_id = useSelector(state => state.dbUsers.userGroups_id);
  const _g_parts_id = useSelector(state => state.dbParams.parts_id);  
  const _g_chapterDir = useSelector(state => state.dbParams.chapterDir);  
  const _g_lessons_id = useSelector(state => state.dbParams.lessons_id);
  const _g_accessToken = useSelector(state => state.dbUsers.accessToken);
  const _g_isOnline = useSelector(state => state.dbParams.isOnline);
  const _g_numFreeLessons = useSelector(state => state.dbParams.numFreeLessons);
  const _g_daysLeft = useSelector(state => state.dbParams.daysLeft);
  const _g_allowFree = useSelector(state => state.dbParams.allowFree);

  const _g_navigate = useNavigate();

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Antd Stuff

  //**********************************************************/
  // This should execute only once and not on every render
  // Ensure that 2nd argument is []
  // This is called once when the component mounts
  useEffect (() => {
    // Object for component variables
    compVar = {
      lessons_id: _g_lessons_id, activeLesson: '',
      lessonCode: '',
      lessons: [], defaults: [],
      numLessons: 0, srNo: 1, lessonPath: '',
      iframeMarginLeft: 0, iframeMarginTop: 0,
      errorMsg: '', renderToggle: false,
      animationBoxHeight: screenHeight - 130,
      displayTypes: [{key: 1, type: 'Teach'}, {key: 2, type: 'Video'}, {key: 3, type: 'Practice'}],
      displayTypes_id: 1, 
    }   

    fetchInitialData();

    // This is called once when the component un-mounts (cleanup)
    // Perform any cleanup tasks here, such as clearing timers or subscriptions
    return () => {
    };
  }, []);

  //**********************************************************/
  // This should execute only when the errorMsg changes
  // Ensure that 2nd argument is [errorMsg]
  // After 5 sec, the error message is auto-closed
  useEffect (() => {
    if (compVar.errorMsg > '') {
      setTimeout(() => {
        compVar.errorMsg = '';
        forceRender();
      }, 5000)
    }

    // This is called once when the component un-mounts (cleanup)
    // Perform any cleanup tasks here, such as clearing timers or subscriptions
    return () => {
    };

  }, [compVar.errorMsg]);

  //**********************************************************/
  // Refresh Data when back online
  useEffect(() => {
    if (_g_isOnline) {
      fetchInitialData();
    }
  }, [_g_isOnline]);  

  //**********************************************************/
  const fetchInitialData = async () => {

    // if not logged in, send back to home page
    if (_g_users_id <= 0) {
      _g_navigate('/Landing');
    }

    // Get Lessons
/*    
    const query = `SELECT iframeMarginLeft, iframeMarginTop FROM defaults`;
    compVar.defaults = await dbGetRecordRaw({query: query}, _g_accessToken);
    if (compVar.defaults.length > 0) {
      compVar.iframeMarginLeft = compVar.defaults[0].iframeMarginLeft; 
      compVar.iframeMarginTop = compVar.defaults[0].iframeMarginTop;
    }
*/

    await filterData();

  }

  //**********************************************************/
  const filterData = async () => {

    setInitDataFetched(false);

    // Get Lessons
    
    setInitDataFetched(true);
    forceRender();
  }


  //**********************************************************/
  const nextPrevLessonIdx = (mode) => {
    let returnIdx = 0;

    const field = (mode === 1) ? 'isLastLesson' : 'isFirstLesson';
    const increment = (mode === 1) ? 1 : -1;

    const idx = compVar.lessons.findIndex(rec => rec.lessons_id === compVar.lessons_id);
    if (idx > -1) {
      returnIdx = (compVar.lessons[idx][field]) ? idx : idx+increment;
    }
    return returnIdx;
  }

  //**********************************************************/
  const getPreviousNextLesson = (mode) => {

    if (!_g_isOnline) {
      message.error('No internet connection');
      return;
    }

    /*=== Get the next/prev lesson id, as desired ===*/
    const idx = nextPrevLessonIdx(mode);

    if (_g_daysLeft < 10 && compVar.lessons[idx].srNo > _g_numFreeLessons && _g_allowFree===0) {
      return;
    }

    compVar.lessons_id = compVar.lessons[idx].lessons_id;
    compVar.activeLesson = compVar.lessons[idx].lesson;
    compVar.srNo = compVar.lessons[idx].srNo;
    compVar.lessonPath = compVar.lessons[idx].lessonPath;
    
    // Save into Redux Store
    dispatch(setParamValues({
      lessons_id: compVar.lessons_id,
      lesson: compVar.activeLesson
    }));
    
    forceRender();
  }

  //**********************************************************/
  const forceRender = () => {
    // Force a render
    setRenderToggle(renderToggle => {return !renderToggle});    
  
    // just a dummy line to get rid of the compiler message
    compVar.renderToggle = renderToggle;
  }

  //**********************************************************/
  const prevNextButtonsJsx = (index) => {

    if (compVar.lessons === undefined) return <></>;

    const idx = compVar.lessons.findIndex(rec => rec.lessons_id === compVar.lessons_id);    
    const currentLesson = compVar.lessons[idx];

    if (index === 1) {
      if (!currentLesson.isFirstLesson) {
        return (<Button className="lessons-video-animation-prev-next-nav-buttons" onClick={() => getPreviousNextLesson(-1)}> <LeftOutlined style={{ marginLeft: 0 }} />Previous Lesson</Button>);
      }      
    } else if (index === 2) {
      if (!currentLesson.isLastLesson) {
        return (<Button className="lessons-video-animation-prev-next-nav-buttons" onClick={() => getPreviousNextLesson(1)}> <RightOutlined style={{ marginLeft: 0 }} />Next Lesson</Button>);
      }      
    } 
    return <></>;
  }

  //**********************************************************/
  const previousNextButtonsPanel = () => {

    return (
      <>
        <div className="lessons-video-animation-prev-next-buttons" style={{flex: 1}}> 
          {prevNextButtonsJsx(1)}
        </div>
        <div className="lessons-video-animation-prev-next-buttons" style={{flex: 3, fontSize: 16}}>                
          {`Lesson ${compVar.srNo} of ${compVar.numLessons}`}
        </div>
        <div className="lessons-video-animation-prev-next-buttons" style={{flex: 1}}>                
          {prevNextButtonsJsx(2)}
        </div>
      </>
    )

  }

  //**********************************************************/
  const displayTypeRadioLayout = () => {    
    if (compVar.displayTypes === undefined) return <></>;

    let displayTypes = [...compVar.displayTypes];

    // If not admin, do not allow teach mode
    if (_g_userGroups_id !== 1) {
      displayTypes.splice(0);
    } 
    
    // If lesson does not have practice, do not allow practice mode
    if (!compVar.lessons[0].hasPractice) {
      displayTypes.splice(2);
    } 

    if (displayTypes.length < 2) {
      /*=== default to video ===*/
      compVar.displayTypes_id = 2;
      return null;
    }

    const idx = displayTypes.findIndex(rec => rec.key === compVar.displayTypes_id);
    compVar.displayTypes_id = (idx < 0) ? 2 : compVar.displayTypes_id;

    return displayTypes.map(rec => {
      return (
        <RadioButton key={rec.key} value={rec.key}>   
          {rec.type}   
        </RadioButton>
      )})        
  }  

  //**********************************************************/
  // onChange of the radioButton (Teach / Video / Practice)
  const onChangeDisplayType = async (e) => {
    compVar.displayTypes_id = e.target.value;
    forceRender();
  }


  //**********************************************************/
  const renderContent = () => {

    if (!initDataFetched) {
      return displaySkeleton()
    }

    const animationHeight = screenHeight-HEADER_HEIGHT-BREADCRUMB_HEIGHT-BOTTOM_GAP-40;
    const animationWidth = Math.floor((16.0/9.0) * animationHeight);

    return (
      <div className="lessons-video-outer-container" style={{height: screenHeight-HEADER_HEIGHT-BREADCRUMB_HEIGHT-BOTTOM_GAP}}>
        <div className="lessons-video-title">
          {compVar.activeLesson}
        </div>
        <div className="lessons-video-content-container" style={{height: screenHeight-HEADER_HEIGHT-BREADCRUMB_HEIGHT-TITLE_HEIGHT-BOTTOM_GAP}}>

          <div className="lessons-video-animation-container" style={{width: animationWidth}}>
            <div key={compVar.lessons_id} className="lessons-video-animation-video-container" style={{height: screenHeight-HEADER_HEIGHT-BREADCRUMB_HEIGHT-TITLE_HEIGHT-BOTTOM_GAP-40}}>
            </div>
            <div className="lessons-video-animation-prev-next-buttons-container" >                        
              {previousNextButtonsPanel()}
            </div>
          </div>                  

          <div style={{flex: 0.05, height: '100%'}}>
          </div>

          <div className="lessons-video-extra-controls-container" style={{flex: 1}}>
            <div className="lessons-video-params-notes-container" >
              <div className="lessons-video-params-container" style={{flex: 1}}>
              </div>
              <div className="lessons-video-notes-container" style={{flex: 1}}>
              </div>
            </div>
            <div className="lessons-video-params-notes-footer">                        
              <RadioGroup style={{buttonStyle: 'solid'}} onChange={onChangeDisplayType} value={compVar.displayTypes_id} buttonStyle="solid">
                {displayTypeRadioLayout()}
              </RadioGroup>
            </div>
          </div>                  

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


export default LessonsVideo;
