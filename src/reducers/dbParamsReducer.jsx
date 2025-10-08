/*================================================================*/
/*=== action.payload is returned as 'res' from the backend ... ===*/
/*=== ... this is returned as an object ... ======================*/
/*=== ... so this is converted into an array of objects ... ======*/
/*=== ... so that libraries like lodash can use it effectively ===*/
/*================================================================*/

import { DB_GET_PARAMS, DB_SET_PARAMS} from '../actions/types';

export default function(state = {
  parts_id: 1, part: '', categories_id: -1, category: '', 
  chapters_id: -1, chapter: '', lessons_id: -1, lesson: '',
  chapterDir: '', daysLeft: 0, warnDaysSubscription: 30, 
  lessonCode: '', lessonSrNo: 1,
  payments_id: '', numFreeLessons: 10,
  webPages_id: -1, isOnline: true, allowFree: false, 
  windowWidth: window.innerWidth, windowHeight: window.innerHeight,
  formula: '`\\( E = mc^2 * \\textcolor{yellow}\\alpha_n \\)`',
  notes: 'Notes'}, action) {

  switch (action.type) {

    case DB_GET_PARAMS:
      return state;
  
    case DB_SET_PARAMS:
      return {...state, ...action.payload};

    default:
      return state;
  }

}
