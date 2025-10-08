import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Breadcrumb } from 'antd';
import { HomeOutlined, LeftOutlined } from '@ant-design/icons';

import './BreadCrumb.css';

function BreadCrumb (props) {

  const _g_category = useSelector(state => state.dbParams.category);
  const _g_chapter = useSelector(state => state.dbParams.chapter);

  const _g_navigate = useNavigate();

  /*=== From the VideosPage, breadCrumbType=3 & home={true} passed as props, so last option ... ===*/
  /*=== ... in which case, breadCrumb displays only the Back option ===*/
  const breadCrumbList = [
    {key: 0, iconType: "home", caption: null, linkPathName: "/LessonsVideo", back: false},
    {key: 3, iconType: "left", caption: null, linkPathName: "", back: true},
  ]

  //**********************************************************/
  const breadCrumbJsx = () => {

    let filteredList = (props.home !== undefined && props.home) ? breadCrumbList.filter(rec => rec.back === true) : breadCrumbList.filter(rec => rec.back === false);

    filteredList = filteredList.filter(rec => rec.key <= props.breadCrumbType);

    /*=== Construct the Bread Crumb ===*/
    const contentListJsx = filteredList.map((rec,index) => {
      
      return (
        <>

          {props.breadCrumbType >= 0 && index === 0 && !rec.back && rec.iconType !== null &&
            <Breadcrumb.Item key={rec.key.toString() + '_1'}>
              <Link to={{pathname: rec.linkPathName, state: {auth: true} }}>
                <HomeOutlined type={rec.iconType} style={{fontSize: 20}}/>
              </Link>
            </Breadcrumb.Item>
          }

          {props.breadCrumbType >= 1 && index === 1 && !rec.back  && rec.caption !== null &&
            <Breadcrumb.Item key={rec.key.toString() + '_2'} style={{fontSize: 20, fontWeight: '600px'}}>
              <Link to={{pathname: rec.linkPathName, state: {auth: true} }}>
                {_g_category}
              </Link>
            </Breadcrumb.Item>
          }

          {props.breadCrumbType >= 2 && index === 2 && !rec.back  && rec.caption !== null &&
            <Breadcrumb.Item key={rec.key.toString() + '_3'} style={{fontSize: 20, fontWeight: '600px'}}>
              <Link to={{pathname: rec.linkPathName, state: {auth: true} }}>
                {_g_chapter}
              </Link>
            </Breadcrumb.Item>
          }

          {props.breadCrumbType >= 0 && index === 0 && rec.back && rec.iconType !== null &&
            <Breadcrumb.Item key={rec.key.toString() + '_4'} onClick={() => {_g_navigate(-1)}}>
              <LeftOutlined type={rec.iconType} style={{fontSize: 20}}/>
            </Breadcrumb.Item>
          }

        </>
      )
    });

    return (
      <div className="breadcrumb-outer-container">
        <Breadcrumb key={-100} style={{fontSize: 20, flex: 16}} separator=">">
          {contentListJsx}
        </Breadcrumb>
      </div>
    );

  }
  
  //**********************************************************/
  const renderContent = () => {

    return (
      breadCrumbJsx()
    )

  }

  return (
    <>
      {renderContent()}
    </>
  )

}


export default BreadCrumb;
