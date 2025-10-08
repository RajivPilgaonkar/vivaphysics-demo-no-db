import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Dropdown, Avatar, message } from 'antd';
import { signOutCurrentUser, setUserValues, setCompanyValues, authVerifyToken, dbGetDefaults, setParamValues, findOrCreateGoogleUser} from '../../actions';
import {menuListing, getUserDetails, getCompanyDetails, createToken} from './CommonFunctions';
import SubscriptionRenewal from './SubscriptionRenewal';
import { ProfileOutlined, ShoppingCartOutlined, TableOutlined, BookOutlined, HomeOutlined, QuestionOutlined, LogoutOutlined } from '@ant-design/icons';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';

import './Header.css';
import ConnectionStatus from './ConnectionStatus';

let compVar = {};

function Header (props) {

  const _g_users_id = useSelector(state => state.dbUsers.users_id);

  //const [signedIn, setSignedIn] = useState((_g_users_id > 0));  
  const [renderToggle, setRenderToggle] = useState(false);  

  const _g_homePage = (props.homePage !== undefined && props.homePage);
  const _g_accessToken = useSelector(state => state.dbUsers.accessToken);

  const _g_userName = useSelector(state => state.dbUsers.userName);
  const _g_email = useSelector(state => state.dbUsers.email);
  const _g_picture = useSelector(state => state.dbUsers.picture);

  const _g_daysLeft = useSelector(state => state.dbParams.daysLeft);
  const _g_warnDaysSubscription = useSelector(state => state.dbParams.warnDaysSubscription);
  const _g_allowFree = useSelector(state => state.dbParams.allowFree);

  const _g_webPages_id = useSelector(state => state.dbParams.webPages_id);
  const _g_isOnline = useSelector(state => state.dbParams.isOnline);

  const _g_navigate = useNavigate();

  // use this to write to the redux store
  const dispatch = useDispatch();

  //**********************************************************/
  // This should execute only once and not on every render
  // Ensure that 2nd argument is []
  // This is called once when the component mounts
  useEffect (() => {
    // Object for component variables
    compVar = {
      tokenExpiryDays: 1,
      users_id: _g_users_id,
      accessToken: _g_accessToken,
      errorMsg: '', renderToggle: false
    }   

    //if (_g_users_id > 0) {
    //  setSignedIn(true);
    //}
  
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
  const fetchInitialData = async () => {

    if (_g_homePage) {
      await checkCurrentUser();
    } 

    //forceRender();
  }

  //**********************************************************/
  const forceRender = () => {
    // Force a render
    setRenderToggle(renderToggle => {return !renderToggle});    
  
    // just a dummy line to get rid of the compiler message
    compVar.renderToggle = renderToggle;
  }

  //**********************************************************/
  const checkCurrentUser = async () => {

    // check current user in backend
    const user = (_g_users_id > 0) ? {users_id: _g_users_id} : {};

    if (user !== undefined && typeof user === 'object' && user.users_id !== null && user.users_id > 0) {      
      await setAsSignedIn(user);
    }
    
  }


  //**********************************************************/
  const setAsSignedIn = async (user) => {

    compVar.users_id = 1;

    // Save into Redux Store
    dispatch(setParamValues({
      lessonCode: 'AM_002',
      lesson: 'Angular Momentum of a Rotating Mass',
      lessonSrNo: 1,
      chapterDir: 'dummy'
    }));

    //_g_navigate('/Chapters');
    _g_navigate('/LessonsVideo');    
  
  }    
  
  //**********************************************************/
  const signOutClick = async () => {

  }

  /*=====================================================================*/
  /*=== DO NOT SHIFT this menuList location wrt signOutClick function ===*/
  /*=== Here menuList has to be defined after signOutClick since a reference is made to it in the array below ===*/
  /*=====================================================================*/
  const menuList = 
  [
  ];


  //**********************************************************/
  const handleMenuClick = (e) => {

  }

  
  //**********************************************************/
  const renderContent = () => {

    const name = (props.displayEmail === undefined || !props.displayEmail) ? `${_g_userName}` : `${_g_userName}  (${_g_email})`;

    return (
      <>
        <div className="header-outer-container">

          <div className="header-logo-container" style={{flex: 6}}>
            Physics Animations
          </div>

          <div className="header-profile-login" style={{flex: 8}}>
          </div>

        </div>

        <ConnectionStatus/>
      </>

    )

  }

  return (
    <>
      {renderContent()}
    </>
  )

}


export default Header;
