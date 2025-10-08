  /*==================================================================*/
  export const getFlightTime = (u, theta, gravity) => {
    const time = 2*u*Math.sin(theta*Math.PI/180) / gravity;
    return time;
  }

  /*==================================================================*/
  export const getFlightRange = (u, theta, gravity) => {
    const time = getFlightTime(u,theta,gravity);
    const range = u * Math.cos(theta*Math.PI/180) * time;
    return range;
  }

  /*==================================================================*/
  export const getFlightMaxHeight = (u, theta, gravity) => {
    const height = u*u * Math.sin(theta*Math.PI/180)*Math.sin(theta*Math.PI/180) / (2*gravity);
    return height;
  }

  /*==================================================================*/
  export const getThetaAtTime = (u, theta0, gravity, time) => {
    const vx = u*Math.cos(theta0*Math.PI/180);
    const vy = u*Math.sin(theta0*Math.PI/180) - gravity*time;
    const theta = Math.atan(vy/vx) * 180/Math.PI;
    return theta;
  }

  /*==================================================================*/
  export const getPosAtTime = (u, theta0, gravity, time) => {
    const px = u*Math.cos(theta0*Math.PI/180)*time;
    const py = u*Math.sin(theta0*Math.PI/180)*time - 0.5*gravity*time*time;
    const pos = {x: px, y: py};
    return pos;
  }

  /*==================================================================*/
  export const get_Y_Pos = (u, theta0, gravity, x_pos) => {
    const py = Math.tan(theta0*Math.PI/180)*x_pos - gravity*x_pos*x_pos/(2*(u*Math.cos(theta0*Math.PI/180))*(u*Math.cos(theta0*Math.PI/180)));
    return py;
  }
  
  /*==================================================================*/
  export const getFlightTimeHeight = (y_disp, u, theta, gravity) => {
    const a = gravity/2;
    const b = -u*Math.sin(theta*Math.PI/180);
    const c = y_disp;

    const time = (-b + Math.sqrt(b*b - 4*a*c))/(2*a);
    return time;
  }
  
  /*==================================================================*/
  export const getFlightRangeHeight = (y_disp, u, theta, gravity) => {
    const time = getFlightTimeHeight(y_disp, u,theta,gravity);
    const range = u * Math.cos(theta*Math.PI/180) * time;
    return range;
  }

  /*==================================================================*/
  export const getPosAtTimeIncline = (u, theta0, gravity, time, inclineAngle) => {
    const px = u*Math.cos((theta0-inclineAngle)*Math.PI/180)*time - 0.5*gravity*Math.sin(inclineAngle*Math.PI/180)*time*time;
    const py = u*Math.sin((theta0-inclineAngle)*Math.PI/180)*time - 0.5*gravity*Math.cos(inclineAngle*Math.PI/180)*time*time;
    const pos = {x: px, y: py};
    return pos;
  }

  /*==================================================================*/
  export const getFlightTimeIncline = (u, theta, gravity, inclineAngle) => {

    const flightTime = 2*u*Math.sin((theta-inclineAngle)*Math.PI/180)/(gravity*Math.cos(inclineAngle*Math.PI/180));

    return flightTime;
  }

  /*==================================================================*/
  export const getRiverBoatAngles = (v_br, destinationAngle, v_r) => {

    const devAngle = Math.atan2(v_r+v_br*Math.cos((90-destinationAngle)*Math.PI/180),v_br*Math.sin((90-destinationAngle)*Math.PI/180))*180/Math.PI;    
    const driftAngle = 90 - devAngle;

    return {devAngle: devAngle, driftAngle: driftAngle}
  }
