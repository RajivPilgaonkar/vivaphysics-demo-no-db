/*================================================================*/
/*=== action.payload is returned as 'res' from the backend ... ===*/
/*=== ... this is returned as an object ... ======================*/
/*=== ... so this is converted into an array of objects ... ======*/
/*=== ... so that libraries like lodash can use it effectively ===*/
/*================================================================*/

import { DB_GET_COMPANY } from '../actions/types';

export default function(state = {companies_id: -1, company: '', email: '', 
                                 address: '', phone: ''}, action) {

  switch (action.type) {

    case DB_GET_COMPANY:
      return {...state, 
              companies_id: action.payload.companies_id,
              company: action.payload.company, 
              email: action.payload.email,
              address: action.payload.address, 
              phone: action.payload.phone } ;
                  
      default:
        return state;
  }

}
