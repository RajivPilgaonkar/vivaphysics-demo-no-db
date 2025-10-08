/*===================================================================*/
/*=== This file is read by node, so this has to be hard-coded ....===*/
/*=== ... and cannot be imported from the config file ===============*/
/*===================================================================*/

const { createProxyMiddleware } = require('http-proxy-middleware');

const localTarget = 'http://localhost:5000';
const remoteTarget = 'https://www.vivaphysics.com';
//const remoteTarget = 'https://www.vptrial.store';

const endPoints = [
  '/auth/google', '/api/current_user','/api/logout','/auth/generateToken', 
  '/auth/verifyToken', '/db/getDefaults', '/db/getUserDetails', '/db/getRecordRaw',
  '/db/saveProfile', '/api/payments', '/api', '/db', '/auth',
  '/api/razorpay/orders', '/api/razorpay/orders/validate',
  '/db/mailInvoice', '/db/getLessonFile'
]

module.exports = function(app) {
    if (process.env.NODE_ENV === 'production') {
      try {      
        app.use('/api/current_user', createProxyMiddleware({target: remoteTarget, changeOrigin: true}))
        app.use('/api/payments', createProxyMiddleware({target: remoteTarget, changeOrigin: true}))
        app.use('/api', createProxyMiddleware({target: remoteTarget, changeOrigin: true}))
        app.use('/db', createProxyMiddleware({target: remoteTarget, changeOrigin: true}))
        app.use('/auth', createProxyMiddleware({ target: remoteTarget, changeOrigin: true}))
      } catch(err){
        console.log(err.message);
      }
    } else {
      try {      
        for (rec of endPoints) {
          app.use(rec, createProxyMiddleware({target: `${localTarget}${rec}`, changeOrigin: true}))
        }
      } catch(err){
        console.log(err.message);
      }
    }
}


