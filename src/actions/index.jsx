import axios from 'axios';
import { DB_SET_PARAMS,
         DB_SET_USER,
         DB_GET_COMPANY} from './types';
import {IP} from '../config/paths';

//**********************************************************/
//*** Email Pdf Invoice to Customer ===*/
//**********************************************************/
export const emailInvoice = async (companies_id, payment_id) => {
  try {
    //await axios.create({baseURL: IP}).get(`/db/getInvoice/${companies_id}/${payment_id}`);
    const res = await axios.create({baseURL: IP}).get(`/db/mailInvoice/${companies_id}/${payment_id}`);
    return res;
  } catch (err) {
    printErrorMessage (err,{});
    throw new Error('There was a problem in printing the invoice');
  }
};

//*****************************************************************************************************/
//*** This is not called through dbGetRecordRaw since this has to be called before the token is obtained
//*****************************************************************************************************/
export const dbGetDefaults = async () => {

  /*=== *** for production version, try using the axios baseURL as described above ===*/
  try {
    const res = await axios.create({baseURL: IP}).get('/db/getDefaults');
    return res.data;
  } catch (err) {
    printErrorMessage (err,{});
    throw new Error('There was a problem in getting the records from Defaults');
  }

};


//**********************************************************/
//*** Get DB Records with Raw Queries ... ******************/
//*** ... Also use for UPDATES / Stored Procedures *********/
//**********************************************************/
export const dbGetRecordRaw = async (data, accessToken) => {

  /*=== *** for production version, try using the axios baseURL as described above ===*/
  try {
    const res = await axios.create({baseURL: IP}).post('/db/getRecordRaw',data,
      {headers: {Authorization: `Bearer ${accessToken}`}}
    );
    return res.data;
  } catch (err) {
    printErrorMessage (err, data);
    throw new Error('There was a problem in getting the record');
  }

};


//********************************************/
//*** Save User Profile ... ******************/
//********************************************/
export const dbSaveProfile = async (data) => {

  try {
    const res = await axios.create({baseURL: IP}).post('/db/saveProfile',data);
    return res.data;
  } catch (err) {
    printErrorMessage (err, data);    
    throw new Error('There was a problem saving the profile');
  }

};

//********************************************/
//*** Save User Profile ... ******************/
//********************************************/
export const dbGetLessonFile = async (data) => {

  try {
    const res = await axios.create({baseURL: IP}).post('/db/getLessonFile',{});
    console.log('res',res);
    return res;
  } catch (err) {
    printErrorMessage (err, data);    
    throw new Error('There was a problem getting the lesson file');
  }

};

//**************************************************************/
//*** Find or Create new user ... based on GoogleId ************/
//**************************************************************/
export const findOrCreateGoogleUser = async (data) => {

  /*=== *** for production version, try using the axios baseURL as described above ===*/
  try {
    const res = await axios.create({baseURL: IP}).post('/db/findOrCreateGoogleUser',data);
    return res.data;
  } catch (err) {
    console.log('error!');    
    printErrorMessage (err,data);
    throw new Error('There was a problem in finding / creating google user');
  }

};


//**********************************************************/
//*** Get Current User from Node / Passport ... ************/
//**********************************************************/
export const currentUser = async (data) => {

  /*=== *** for production version, try using the axios baseURL as described above ===*/
  try {
    const res = await axios.create({baseURL: IP}).get('/api/current_user');
    return res.data;
  } catch (err) {
    printErrorMessage (err,data);
    throw new Error('There was a problem in getting the record');
  }

};

//**********************************************************/
//*** Sign Out Current User from Node / Passport ... *******/
//**********************************************************/
export const signOutCurrentUser = async (data) => {

  try {
    const res = await axios.create({baseURL: IP}).post('/api/logout');
    return res.data;
  } catch (err) {
    printErrorMessage (err,data);
    //throw new Error('There was a problem in getting the record');
    return {success: -1};
  }

};

//**********************************************************/
//*** Initiate RazorPay payment to obtain orders_id ... ****/
//**********************************************************/
export const dbInitiatePayment = async (data) => {

  try {
    const res = await axios.create({baseURL: IP}).post('/api/razorpay/orders',data);
    return res.data;
  } catch (err) {
    printErrorMessage (err, data);
    throw new Error('There was a problem in initiating the payment');
  }

};

//*********************************************************************/
//*** Validate RazorPay payment after obtaining data from RazorPay ****/
//*********************************************************************/
export const dbValidatePayment = async (data) => {

  try {
    const res = await axios.create({baseURL: IP}).post('/api/razorpay/orders/validate',data);
    return res.data;
  } catch (err) {
    printErrorMessage (err, data);    
    throw new Error('There was a problem validating the razorpay payment');
  }

};

//*****************************************/
//*** Save User Details to Redux Store ****/
//*****************************************/
export const setUserValues = (userObj) => (dispatch) => {
  dispatch({ type: DB_SET_USER, payload: userObj });
};

//********************************************/
//*** Save Company Details to Redux Store ****/
//********************************************/
export const setCompanyValues = (companyObj) => (dispatch) => {
  dispatch({ type: DB_GET_COMPANY, payload: companyObj });
};

//**********************************************/
//*** Save Parameter Details to Redux Store ****/
//**********************************************/
export const setParamValues = (paramObj) => (dispatch) => {
  dispatch({ type: DB_SET_PARAMS, payload: paramObj });
};

//**************************************/
//*** JWT Tokens (Token Generation) ****/
//**************************************/
export const generateToken = async (data) => {

  try {
    const res = await axios.create({baseURL: IP}).post('/auth/generateToken',data);
    return res.data;
  } catch (err) {
    printErrorMessage (err, data);
    throw new Error('There was a problem in generating a token');
  }

};

//****************************************/
//*** JWT Tokens (Token Verification) ****/
//****************************************/
export const authVerifyToken = async (data) => {

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + data.accessToken
  }

  try {
    const res = await axios.create({baseURL: IP}).post('/auth/verifyToken',{}, {headers: headers});
    return res.data;
  } catch (err) {
    return {success: -1};
  }

};

//****************************/
//*** Print Error Message ****/
//****************************/
const printErrorMessage = (err, data) => {
  console.log('================================');
  console.log('data',data);
  if (err.message !== undefined || err.message !== null) {
    console.log('err',err.message);
  } else {
    console.log("Error getting record:", err);
  }
  console.log('================================');

}