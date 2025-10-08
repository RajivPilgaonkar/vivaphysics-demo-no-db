import React from 'react';
import { Skeleton } from 'antd';
import {dbGetRecordRaw, generateToken, dbGetDefaults} from '../../actions';
import { ANTD_SKELETON_ROWS_PER_PAGE, screenHeight, HEADER_HEIGHT, BREADCRUMB_HEIGHT } from '../../config/paths';

import moment from 'moment';

//var moment = require('moment');

//**********************************************************/
export const menuListing = (menuList) => {

  /*=== Construct the menu ===*/
  const menuItems = menuList.map(rec => {

    const itemObj = {
      label: (rec.caption !== undefined) ? rec.caption : '-'.repeat(25),
      key: rec.key,
      icon: (rec.icon !== undefined) ? rec.icon : null,
      danger: (rec.color !== null),
    }

    if (rec.type === 'item') {
      return (itemObj);
    }

    return ({...itemObj, disabled: true});

  });

  return menuItems;

}

//**********************************************************/
export const getUserDetails = async (users_id,accessToken) => {

  let userDetailsObj = {
    users_id: users_id, userName: '', email: '', picture: '', payments: [], userGroups_id: 0
  }

  // Get User Details    
  let query = `SELECT userName, email, picture, userGroups_id FROM users
    WHERE users_id = ${users_id}`;
  const userDetails = await dbGetRecordRaw({query: query},accessToken);

  if (userDetails.length > 0) {
    userDetailsObj = {...userDetailsObj,
                      userName: userDetails[0].userName,
                      email: userDetails[0].email, 
                      picture: userDetails[0].picture,
                      userGroups_id: userDetails[0].userGroups_id
                    }
  }

  // Get User Subscription Expiry
  query = `SELECT parts_id, expiresOn
             FROM userPayments
            WHERE users_id = ${users_id}`;
  const userPayments = await dbGetRecordRaw({query: query},accessToken);

  if (userPayments.length > 0) {
    userDetailsObj = {...userDetailsObj, payments: userPayments}
  }

  return userDetailsObj;

}

//**********************************************************/
export const getCompanyDetails = async (accessToken) => {

  let companyObj = {
    companies_id: 1, company: 'RishiGyan Tech', email: 'support@vivaphysics.com', 
    address: 'AG1 Campo Verde, Caranzalem, Goa - 403002', phone: '9822123XXX'
  }

  // Get Company Details    
  let query = `SELECT companies_id, company, email, address, phone FROM companies`
  const companyDetails = await dbGetRecordRaw({query: query},accessToken);

  if (companyDetails.length > 0) {
    companyObj = {...companyObj,
                  companies_id: companyDetails[0].companies_id, 
                  company: companyDetails[0].company,
                  email: companyDetails[0].email, 
                  address: companyDetails[0].address, 
                  phone: companyDetails[0].phone
                }
  }

  return companyObj;

}

//**********************************************************/
export const getDefaultDetails = async () => {

  let defaultObj = {
    partSubsPeriod: 1, numFreeLessons: 10, trialPeriod: 15, 
    warnDaysSubscription: 30, iframeMarginLeft: 0, iframeMarginTop: 0,
    tokenExpiryDays: 1, allowFree: 0
  }

  // Get Default Details    
  // This is not called through dbGetRecordRaw since this has to be called before the token is obtained
  const defaultDetails = await dbGetDefaults();

  if (defaultDetails.length > 0) {
    defaultObj = {...defaultObj,
                  partSubsPeriod: defaultDetails[0].partSubsPeriod, 
                  numFreeLessons: defaultDetails[0].numFreeLessons,
                  trialPeriod: defaultDetails[0].trialPeriod, 
                  warnDaysSubscription: defaultDetails[0].warnDaysSubscription, 
                  tokenExpiryDays: defaultDetails[0].tokenExpiryDays,
                  allowFree: defaultDetails[0].allowFree,
                  iframeMarginLeft: defaultDetails[0].iframeMarginLeft,
                  iframeMarginTop: defaultDetails[0].iframeMarginTop,
                }
  }

  return defaultObj;

}

//**********************************************************/
export const displaySkeleton = () => {

  const pageHeight = screenHeight - HEADER_HEIGHT - BREADCRUMB_HEIGHT;
  const rowsPerPage = Math.ceil((ANTD_SKELETON_ROWS_PER_PAGE/540) * pageHeight);

  return (
    <>
      <Skeleton active paragraph={{ rows: rowsPerPage }}> 
      </Skeleton>
    </>  
  )  
}

//**********************************************************/
export const formatNumberWithCommas = (x) => {
  return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

//**********************************************************/
export const formatDateLong = (x) => {
  return moment(x).format('ll');
}

//**********************************************************/
export const today = (fmt) => {
  return moment().format(fmt);
}

//**********************************************************/
export const dateDiffDays = (startDate, endDate) => {
  const stateDateMoment = moment(startDate);
  const endDateMoment = moment(endDate);
  return stateDateMoment.diff(endDateMoment, 'days') 
}

//**********************************************************/
export const subscriptionStatus = (expiresOn) => {
  const today = moment();
  const expiresOnMoment = moment(expiresOn);
  const days = expiresOnMoment.diff(today, 'days');

  let status = 'Active';
  if (days < 0) {
    status = 'Expired';
  } else if (days < 30) {
    status = 'Please Renew Soon';
  }

  return status;

}

//**********************************************************/
export const createToken = async (users_id) => {

  // get token expiry days
  const defaultDetails = await getDefaultDetails();
  const tokenExpiryDays = (defaultDetails.length > 0) ? defaultDetails[0].tokenExpiryDays : 1;
  
  // Generate new token
  let token = null;
  try {
    token = await generateToken({userName: users_id.toString(), expiryDays: tokenExpiryDays});          
  } catch (err) {
    alert('There was a problem in generating a token');        
  }

  return token;
  
}
