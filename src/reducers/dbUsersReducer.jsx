/*================================================================*/
/*=== action.payload is returned as 'res' from the backend ... ===*/
/*=== ... this is returned as an object ... ======================*/
/*=== ... so this is converted into an array of objects ... ======*/
/*=== ... so that libraries like lodash can use it effectively ===*/
/*================================================================*/

import { DB_GET_USER, DB_SET_USER } from '../actions/types';

export default function(state = {users_id: -1, userName: '', google_id: '', email: '', 
                        picture: '', address: '', city: '', college: '', phone: '',
                        userTypes_id: 1, payments: [], userGroups_id: 0, accessToken: ''}, action) {

  switch (action.type) {

    case DB_GET_USER:
      return state;

    case DB_SET_USER:
      return {...state, ...action.payload};
                        
    default:
      return state;
  }

}
