import React from 'react';
import { Link } from 'react-router-dom';

import './DownloadApp.css';

function DownloadApp () {

  //**********************************************************/
  const downloadAppNotificationJsx = () => {

    return (
      <div className="download-app-warning">
        {'Your screen is too small. Please use this on a desktop/laptop OR download the app '}
      </div>
    );

  }

  //**********************************************************/
  const downloadAppLinkJsx = (mode) => {

    const text = (mode === 1) ? '' : 'Download App';

    return (
      <div className="download-app-renewal-link">
        <Link to={{pathname: "/Subscription"}}>
          <div className="download-app-renewal-link">{text}</div>
        </Link>
      </div>
    );

  }

  //**********************************************************/
  const downloadAppJsx = () => {

    return (
      <div className="download-app-outer-container">
        {downloadAppLinkJsx(1)}
        {downloadAppNotificationJsx()}
        {downloadAppLinkJsx(2)}
      </div>
    );

  }
  
  //**********************************************************/
  const renderContent = () => {

    return (
      downloadAppJsx()
    )

  }

  return (
    <>
      {renderContent()}
    </>
  )

}


export default DownloadApp;
