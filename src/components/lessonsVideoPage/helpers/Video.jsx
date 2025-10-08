import React, { useEffect, Suspense } from 'react';
import ReactPlayer from 'react-player'

let compVar = {};

function Video (props) {

  //**********************************************************/
  // This should execute only once and not on every render
  // Ensure that 2nd argument is []
  // This is called once when the component mounts
  useEffect (() => {
    // Object for component variables
    compVar = {
      errorMsg: '', renderToggle: false,
    }   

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
  const renderContent = () => {

    return (
      <>
        <Suspense>
            <ReactPlayer
              url={props.lessonVideoPath}
              height={props.height}
              width={props.width}
              controls={true}
            >
          </ReactPlayer>
        </Suspense>
      </>
    )

  }

  return (
    <>
      {renderContent()}
    </>
  )

}


export default Video;
