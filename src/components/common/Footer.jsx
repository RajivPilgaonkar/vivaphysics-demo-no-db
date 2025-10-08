import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { HomeOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';

import './Footer.css';

function Footer () {

  const _g_companies = useSelector(state => state.dbCompanies);

  //**********************************************************/
  const footerItemJsx = (elementsLine) => {

    const contentJsx = elementsLine.elements.map(rec => {

      const fontSize = (rec.fontSize !== undefined) ? rec.fontSize : null;
      const fontWeight = (rec.fontWeight !== undefined) ? rec.fontWeight : null;
      const color = (rec.color !== undefined) ? rec.color : null;

      return (
        <div key={rec.key2} style={{display: 'flex', flexDirection: 'row', flex: 1}}>          
          <div className='footer-element-icon'>
            {rec.iconType !== null && rec.icon !== undefined &&
              rec.icon
            }
          </div>
          <div className='footer-element-text' style={{fontSize: fontSize, fontWeight: fontWeight, color: color}}>
            {rec.caption !== null &&
              (rec.linkPathName !== undefined) ? <Link to={{pathname: rec.linkPathName, state: {auth: true}}}>{rec.caption}</Link> : rec.caption
            }
          </div>
        </div>
      )
    });

    return contentJsx;

  }

  //**********************************************************/
  const footerJsx = () => {

    const contentList = 
    [
      {key: 0, elements: [
        {key2: 0, iconType: null, caption: 'VivaPhysics.', fontSize: 24, fontWeight: 600},
        {key2: 1, iconType: null, caption: null},
        {key2: 2, iconType: null, caption: null},
      ]},
      {key: 1, elements: [
        {key2: 0, iconType: 'home', caption: _g_companies.address, icon: <HomeOutlined/>},
        {key2: 1, iconType: 'mail', caption: _g_companies.email, icon: <MailOutlined/>},
        {key2: 2, iconType: null, caption: 'Privacy Policy / T&C', linkPathName: '/PrivacyPolicy'},
      ]},
      {key: 2, elements: [
        {key2: 0, iconType: null, caption: null},
        {key2: 1, iconType: 'phone', caption: _g_companies.phone, icon: <PhoneOutlined/>},
        {key2: 2, iconType: null, caption: 'About Us', linkPathName: '/AboutUs'},
      ]},
      {key: 3, elements: [
        {key2: 0, iconType: null, caption: null},
        {key2: 1, iconType: null, caption: '2024. RishiGyan Tech. All rights reserved', fontSize: 12, color: 'rgba(255,255,255,0.5)'},
        {key2: 2, iconType: null, caption: null},
      ]}
    ];

    /*=== Construct the menu ===*/
    const contentListJsx = contentList.map(rec => {
      return (
        <div key={rec.key} className='footer-element-line'>
          {footerItemJsx(rec)}
        </div>
      )
    });

    return contentListJsx;

  }
  
  //**********************************************************/
  const renderContent = () => {

    return (
      <div className="footer-outer-container">
        {footerJsx()}
      </div>
    )

  }

  return (
    <>
      {renderContent()}
    </>
  )

}


export default Footer;
