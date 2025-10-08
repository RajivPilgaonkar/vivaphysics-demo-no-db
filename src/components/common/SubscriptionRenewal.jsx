import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import './SubscriptionRenewal.css';

function SubscriptionRenewal () {

  const _g_daysLeft = useSelector(state => state.dbParams.daysLeft);
  const _g_warnDaysSubscription = useSelector(state => state.dbParams.warnDaysSubscription);
  const _g_payments_id = useSelector(state => state.dbParams.payments_id);

  //**********************************************************/
  const subscriptionWarningJsx = () => {

    let text = '';
    let mode = (_g_payments_id === 'TRIAL') ? 'Trial period' : 'Subscription';

    if (_g_daysLeft < -2) {
      text = `${mode} Expired`;
    } else if (_g_daysLeft < 0) {
      text = `Your ${mode} has expired. Please renew.`;
    } else if (_g_daysLeft === 0) {
      text = `Your ${mode} is expiring today. Please renew to continue learning.`;
    } else if (_g_daysLeft === 1) {
      text = `Your ${mode} is expiring tomorrow. Please renew to continue learning.`;
    } else if (_g_daysLeft > 0 && _g_daysLeft < _g_warnDaysSubscription) {
      text = `Your ${mode} expires in ${_g_daysLeft} days. Please renew to continue learning.`;
    }

    return (
      <div className="subscription-renewal-warning">
        {text}
      </div>
    );

  }

  //**********************************************************/
  const subscriptionRenewalLinkJsx = (mode) => {

    const text = (mode === 1) ? '' : 'Renew';

    return (
      <div className="subscription-renewal-link">
        <Link to={{pathname: "/Subscription"}}>
          <div className="subscription-renewal-link">{text}</div>
        </Link>
      </div>
    );

  }

  //**********************************************************/
  const subscriptionRenewalJsx = () => {

    return (
      <div className="subscription-renewal-outer-container">
        {subscriptionRenewalLinkJsx(1)}
        {subscriptionWarningJsx()}
        {subscriptionRenewalLinkJsx(2)}
      </div>
    );

  }
  
  //**********************************************************/
  const renderContent = () => {

    return (
      subscriptionRenewalJsx()
    )

  }

  return (
    <>
      {renderContent()}
    </>
  )

}


export default SubscriptionRenewal;
