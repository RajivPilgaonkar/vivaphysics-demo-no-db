import React, { Suspense, useEffect, useState, useRef, lazy } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Button, message, Radio } from 'antd';
import { dbGetRecordRaw, setParamValues, dbGetLessonFile} from '../../actions';
import { screenHeight, HEADER_HEIGHT, BREADCRUMB_HEIGHT } from '../../config/paths';
import {displaySkeleton} from '../common/CommonFunctions';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import {MathJaxContext} from 'better-react-mathjax'
import {checkFileExists} from '../../lessons/common/Utilities';
import Canvas3D from './helpers/Canvas3D';
import Video from './helpers/Video';
import FormulaDiv from './helpers/FormulaDiv'

import './LessonsVideo.css';

// Antd Stuff
const RadioButton = Radio.Button;
const RadioGroup = Radio.Group;  
const TITLE_HEIGHT = 30;
const BOTTOM_GAP = 3;

let compVar = {};
let NotesComponent = <div></div>;

import Note_AM_002 from '../../notes/1/dummy/AM_002.jsx';
import Note_AM_009 from '../../notes/1/dummy/AM_009.jsx';
import Note_RO_029 from '../../notes/1/dummy/RO_029.jsx';
import Note_CO_019 from '../../notes/1/dummy/CO_019.jsx';
import Note_CO_022 from '../../notes/1/dummy/CO_022.jsx';
import Note_MO_004 from '../../notes/1/dummy/MO_004.jsx';

const NOTES_MAP = {
  'AM_002': Note_AM_002,
  'AM_009': Note_AM_009,
  'RO_029': Note_RO_029,
  'CO_019': Note_CO_019,
  'CO_022': Note_CO_022,
  'MO_004': Note_MO_004,
};

function LessonsVideo () {

  const [renderToggle, setRenderToggle] = useState(false);  
  const [initDataFetched, setInitDataFetched] = useState(false);  
  const [lessonSrNo, setLessonSrNo] = useState(1);  

  const _g_userGroups_id = useSelector(state => state.dbUsers.userGroups_id);
  const _g_parts_id = 1;  
  const _g_isOnline = useSelector(state => state.dbParams.isOnline);

  let _g_chapterDir = 'dummy';  
  let _g_lessons_id = useSelector(state => state.dbParams.lessons_id);
  let _g_lessonCode = useSelector(state => state.dbParams.lessonCode);
  let _g_lesson = useSelector(state => state.dbParams.lesson);
  let _g_lessonSrNo = useSelector(state => state.dbParams.lessonSrNo);

  const _g_LessonArray = [
    {chapterDir: 'dummy', lessonCode: 'AM_002', lesson: 'Angular Momentum of a Rotating Mass', lessonSrNo: 1},
    {chapterDir: 'dummy', lessonCode: 'AM_009', lesson: 'Conservation of Angular Momentum', lessonSrNo: 2},
    {chapterDir: 'dummy', lessonCode: 'RO_029', lesson: 'The Perpendicular Axis Theorem for a Thin Square', lessonSrNo: 3},
    {chapterDir: 'dummy', lessonCode: 'CO_019', lesson: 'Coefficient of Restitution on an Incline', lessonSrNo: 4},
    {chapterDir: 'dummy', lessonCode: 'CO_022', lesson: 'Oblique Collisions', lessonSrNo: 5},
    {chapterDir: 'dummy', lessonCode: 'MO_004', lesson: 'Conservation of Linear Momentum', lessonSrNo: 6},
  ];

  const _g_navigate = useNavigate();

  // use this to write to the redux store
  const dispatch = useDispatch();

  //const notes = import.meta.glob('../../notes/**/*.jsx');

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
      numLessons: 0, srNo: 1, lessonPath: '', lessonVideoPath: '', hasPractice: 0,
      iframeMarginLeft: 0, iframeMarginTop: 0,
      errorMsg: '', renderToggle: false,
      animationBoxHeight: screenHeight - 130,
      displayTypes: [{key: 1, type: 'Teach'}, {key: 2, type: 'Video'}, {key: 3, type: 'Practice'}],
      displayTypes_id: 1, activeContainer: 1,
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

    if (_g_lessonCode === undefined || _g_lessonCode === null || _g_lessonCode.trim()==='') {
      _g_lessonCode = _g_LessonArray[0].lessonCode;
      _g_lesson = _g_LessonArray[0].lesson;
      _g_lessonSrNo = _g_LessonArray[0].lessonSrNo;
    }

    if (_g_chapterDir === 'dummy') {
      compVar.lessonPath = '../../lessons/1/dummy/'+ `${_g_lessonCode}` + '.jsx';
    } else {
      compVar.lessonPath = '../../lessons/1/'+ `${_g_chapterDir.toString()}` + '/' + `${_g_lessonCode}` + '.jsx';
    }

    compVar.activeLesson = _g_lesson;

    // if not logged in, send back to home page

    await filterData();

  }

  //**********************************************************/
  const filterData = async () => {

    setInitDataFetched(false);

    // Get Lessons

    // Get the notes for this lesson
    //NotesComponent = lazy(() => import(/* @vite-ignore */`../../lessons/${_g_parts_id.toString()}/${_g_chapterDir}/notes/${compVar.lessonCode}.jsx`));

    //const notesPath = `../../lessons/${_g_parts_id.toString()}/${_g_chapterDir}/notes/${compVar.lessonCode}.jsx`;
    //const notesPath = `//localhost:3000/lessons/${_g_parts_id.toString()}/${_g_chapterDir}/notes/${compVar.lessonCode}.jsx`;
    let notesPath = '';
    if (_g_chapterDir === 'dummy') {
      notesPath = `../../notes/1/dummy/${_g_lessonCode}.jsx`;
    } else {
      notesPath = `../../notes/${_g_parts_id.toString()}/${_g_chapterDir}/${_g_lessonCode}.jsx`;
    }

    NotesComponent = NOTES_MAP[_g_lessonCode] || null;

/*
    NotesComponent = lazy(() => {
      const importJsx = notes[notesPath]();
      return (importJsx);
      //return import(notesPath);
    });
*/

    //const x = await loadLessonComponent();
    //console.log('x',x);

    // Save into Redux Store
    dispatch(setParamValues({
      lessons_id: compVar.lessons_id,
      lesson: compVar.activeLesson
    }));

    compVar.numLessons = compVar.lessons.length;

    // add more utility fields which are useful later

    //console.log('before res ==================');    
    //const res = await dbGetLessonFile(null);    
    
    setInitDataFetched(true);
    setLessonSrNo(_g_lessonSrNo);
    forceRender();
  }

  //**********************************************************/
  const getPreviousNextLesson = async (mode) => {

    /*=== Get the next/prev lesson id, as desired ===*/
    let idx = _g_lessonSrNo-1;
    if (mode === 1) {
      idx = ((_g_lessonSrNo >= 6) ? 0 : _g_lessonSrNo);
    } else {
      idx = ((_g_lessonSrNo <= 1) ? 5 : _g_lessonSrNo-2);
    }
    
    _g_lessonSrNo = idx+1;
    _g_lessonCode = _g_LessonArray[idx].lessonCode;
    _g_lesson = _g_LessonArray[idx].lesson;

    compVar.activeLesson = _g_LessonArray[idx].lesson;
    compVar.lessonCode = _g_LessonArray[idx].lessonCode;
    compVar.srNo = _g_LessonArray[idx].lessonSrNo;
    compVar.lessonPath = '../../lessons/1/'+ `${_g_chapterDir.toString()}` + '/' + `${_g_lessonCode}` + '.jsx';
    compVar.lessonVideoPath = './videos/dummy.mp4';
    compVar.hasPractice = 1;    


    // Get the notes for this lesson
    //NotesComponent = lazy(() => import(/* @vite-ignore */`../../lessons/${_g_parts_id.toString()}/${_g_chapterDir}/notes/${compVar.lessonCode}.jsx`));
    //const notesPath = `../../lessons/${_g_parts_id.toString()}/${_g_chapterDir}/notes/${compVar.lessonCode}.jsx`;
    const notesPath = `../../notes/${_g_parts_id.toString()}/${_g_chapterDir}/${_g_lessonCode}.jsx`;

    NotesComponent = NOTES_MAP[_g_lessonCode] || null;

/*    
    NotesComponent = lazy(() => {
      const importJsx = notes[notesPath]();
      return (importJsx);
    });
*/

    // Save into Redux Store
    dispatch(setParamValues({
      lessonCode: _g_lessonCode,
      lesson: _g_lesson,
      lessonSrNo: _g_lessonSrNo
    }));

    setLessonSrNo(_g_lessonSrNo);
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

    if (index === 1) {
        return (<Button className="lessons-video-animation-prev-next-nav-buttons" onClick={() => getPreviousNextLesson(-1)}> <LeftOutlined style={{ marginLeft: 0 }} />Previous Lesson</Button>);
    } else if (index === 2) {
        return (<Button className="lessons-video-animation-prev-next-nav-buttons" onClick={() => getPreviousNextLesson(1)}> <RightOutlined style={{ marginLeft: 0 }} />Next Lesson</Button>);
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
          {`Lesson ${_g_lessonSrNo} of ${6}`}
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
      displayTypes = displayTypes.filter(rec => rec.key !== 1);
    } 

    // If lesson does not have practice, do not allow practice mode
    if (compVar.hasPractice === 0) {
      displayTypes = displayTypes.filter(rec => rec.key !== 3);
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

    let flexParams = (compVar.activeContainer === 1) ? 0.0 : 1;
    let flexNotes = (compVar.activeContainer === 1) ? 1 : 0.05;

    flexParams = (compVar.displayTypes_id === 2) ? 0 : flexParams;
    flexNotes = (compVar.displayTypes_id === 2) ? 1 : flexNotes;

    flexParams = (compVar.displayTypes_id === 3) ? 0 : flexParams;
    flexNotes = (compVar.displayTypes_id === 3) ? 1 : flexNotes;

    return (
      <div key={lessonSrNo} className="lessons-video-outer-container" style={{height: screenHeight-HEADER_HEIGHT-BREADCRUMB_HEIGHT-BOTTOM_GAP}}>

        <div className="lessons-video-title-line">
          <div className="lessons-video-title" style={{width: animationWidth}}>
            {compVar.activeLesson}
          </div>
          <div className="lessons-video-title" style={{flex: 0.05}}>
          </div>
          <div style={{flex: 1}}>
          </div>
        </div>

        <div className="lessons-video-content-container" style={{height: screenHeight-HEADER_HEIGHT-BREADCRUMB_HEIGHT-TITLE_HEIGHT-BOTTOM_GAP}}>

          <div key={lessonSrNo} className="lessons-video-animation-container" style={{width: animationWidth}}>
            <div key={lessonSrNo} className="lessons-video-animation-video-container" style={{height: screenHeight-HEADER_HEIGHT-BREADCRUMB_HEIGHT-TITLE_HEIGHT-BOTTOM_GAP-40, position: 'relative'}}>
              {
                <>
                  <MathJaxContext>
                    <FormulaDiv></FormulaDiv>
                  </MathJaxContext>
                  <Canvas3D lessonPath={compVar.lessonPath} mode={compVar.displayTypes_id} key={compVar.lessonPath} srNo={lessonSrNo}></Canvas3D>
                </>
              }
              {compVar.displayTypes_id === 22 &&
                <Video lessonVideoPath={compVar.lessonVideoPath} width={animationWidth} height={screenHeight-HEADER_HEIGHT-BREADCRUMB_HEIGHT-TITLE_HEIGHT-BOTTOM_GAP-40}></Video>
              }
            </div>
            <div style={{height: 1, width: '100%'}} >                        
            </div>
            <div className="lessons-video-animation-prev-next-buttons-container" >                        
              {previousNextButtonsPanel()}
            </div>
          </div>                  

          <div style={{flex: 0.05, height: '100%'}}>
          </div>

          <div className="lessons-video-extra-controls-container" style={{flex: 1}}>
            <div className="lessons-video-params-notes-container" >
              {((1===2) && compVar.displayTypes_id === 1 || compVar.displayTypes_id === 3) &&
                <div className="lessons-video-params-container"  style={{flex: flexParams}}>
                </div>
              }
              {1===2 &&
                <div className="lessons-video-notes-container"  style={{flex: flexNotes, color: 'black', overflowY: 'auto', maxHeight: animationHeight-TITLE_HEIGHT, paddingLeft: 5, paddingRight: 5, fontFamily: 'Lato', border: '1px solid #595959'}}>
                  <MathJaxContext>
                    <Suspense>
                      <NotesComponent />
                    </Suspense>
                  </MathJaxContext>
                </div>
              }
            </div>
            <div style={{height: 1, width: '100%'}} >                        
            </div>
            <div className="lessons-video-params-notes-footer" style={{display: 'none'}}>                        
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
