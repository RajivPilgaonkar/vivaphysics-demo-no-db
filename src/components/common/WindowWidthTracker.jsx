import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues } from '../../actions';

const WindowWidthTracker = () => {

  const dispatch = useDispatch();

  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };    

    window.addEventListener('resize', handleResize);

    // Save to redux store 
    dispatch(setParamValues({
      windowWidth: window.innerWidth,
      windowHeight: window.innerHeight
    }));


    // Cleanup the event listener on component unmount
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  });

  return null;
};

export default WindowWidthTracker;
