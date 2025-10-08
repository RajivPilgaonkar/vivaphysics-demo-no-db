import React, {useEffect} from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import styles from './globalStyles.module.css';

import LandingPage from './landingPage/LandingPage';
import LessonsVideoPage from './lessonsVideoPage/LessonsVideoPage';

import {GoogleOAuthProvider} from '@react-oauth/google';
import {GOOGLE_CLIENT_ID} from '../config/paths'

import WebFont from 'webfontloader';

import 'antd/dist/reset.css';

function App() {

  const routes = [
    {key: 0, path: "/Landing", component: <LandingPage/>},
    {key: 4, path: "/LessonsVideo", component: <LessonsVideoPage/>},
  ];

  //**********************************************************/
  // This should execute only once and not on every render
  // Ensure that 2nd argument is []
  // This is called once when the component mounts
  useEffect (() => {

    // load googe font
    //const WebFont = require('webfontloader');
    WebFont.load({
      google: {
        families: ['Lato']
      }
    });

    // This is called once when the component un-mounts (cleanup)
    // Perform any cleanup tasks here, such as clearing timers or subscriptions
    return () => {
    };
  }, []);

  //**********************************************************/
  const routesJsx = () => {
    return (
      routes.map(rec => {
        return (
          <Route key={rec.key} path={rec.path} element={rec.component} />
        )
      })
    )
  }


  //**********************************************************/
  const defaultWebPage = () => {
    return (<Route path={"/"} element={<LessonsVideoPage/>} />);
  }

  //**********************************************************/
  return (
    <>

      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <div>
        <BrowserRouter /*basename={process.env.PUBLIC_URL}*/>
          <div className={styles.body}>
            <Routes>
              {routesJsx()}
              {defaultWebPage()}
            </Routes>
          </div>
        </BrowserRouter>
      </div>
      </GoogleOAuthProvider>
    </>
  );

}

export default App;



