import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setParamValues } from '../../actions';

const ConnectionStatus = () => {

  // use this to write to the redux store
  const dispatch = useDispatch();

  useEffect(() => {
    const handleOnline = () => {
      // Save into Redux Store 
      dispatch(setParamValues({isOnline: true}));
    };

    const handleOffline = () => {
      // Save into Redux Store
      dispatch(setParamValues({isOnline: false}));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (<React.Fragment></React.Fragment>);

};

export default ConnectionStatus;