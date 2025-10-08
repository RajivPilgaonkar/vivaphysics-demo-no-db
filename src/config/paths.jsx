/*=============*/
/*=== PORTS ===*/
/*=============*/
const NODE_PORT = '5000';
//const PORT = '3000';

/*==============*/
/*=== DOMAIN ===*/
/*==============*/
const DOMAIN = 'vivaphysics.com';
//const DOMAIN = 'vptrial.store';

/*=============*/
/*=== PATHS ===*/
/*=============*/
const IP = (process.env.NODE_ENV === 'production') ? `https://www.${DOMAIN}` : `http://localhost:${NODE_PORT}`;
const coursePath = (process.env.NODE_ENV === 'production') ? 'content/courses/' : 'vivaphysics/courses/';
const animation_path = (process.env.NODE_ENV === 'production') ? `${IP}/${coursePath}` : `http://localhost/${coursePath}`;

/*==================*/
/*=== DIMENSIONS ===*/
/*==================*/
const screenWidth = window.innerWidth;
const screenHeight = window.innerHeight;
const smallScreenWidth = 1000;

let HEADER_HEIGHT=60;
let BREADCRUMB_HEIGHT=40;
const ANTD_SKELETON_ROWS_PER_PAGE = 17;

/*============*/
/*=== KEYS ===*/
/*============*/
const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID;
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export {
    NODE_PORT, DOMAIN, 
    screenWidth, screenHeight, smallScreenWidth,
    animation_path as lessonPhpPath,
    IP, 
    HEADER_HEIGHT,
    BREADCRUMB_HEIGHT,
    RAZORPAY_KEY_ID,
    ANTD_SKELETON_ROWS_PER_PAGE,
    GOOGLE_CLIENT_ID
};
