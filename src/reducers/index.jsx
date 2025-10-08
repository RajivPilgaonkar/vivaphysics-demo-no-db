import { combineReducers } from 'redux';
import dbParamsReducer from './dbParamsReducer';
import dbCompaniesReducer from './dbCompaniesReducer';
import dbUsersReducer from './dbUsersReducer';

export default combineReducers({
  dbParams: dbParamsReducer,
  dbCompanies: dbCompaniesReducer,
  dbUsers: dbUsersReducer,
});
