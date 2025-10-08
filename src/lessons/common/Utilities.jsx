import * as THREE from 'three';

/*==================================================================*/
  export const setPointsFarAway = (numPoints, positionsArray) => {
    for (let i = 0; i < numPoints; i++) {
      positionsArray[i * 3] = 0;
      positionsArray[i * 3 + 1] = 0;
      positionsArray[i * 3 + 2] = -100;
    }
    
  }

  /*==================================================================*/
  export const setRefVisibility = (refArray, value) => {
    for (const rec of refArray) {
      rec.current.visible = value;
    }    
  }

  /*==================================================================*/
  export const checkFileExists = async (url) => {
    try {
      const response = await fetch(url);
      return response.ok; // returns true if the file exists, false if it doesn't
    } catch (err) {
      console.error('Error checking file existence:', err);
      return false;
    }
  };
  
  /*==================================================================*/
  export const clearCanvas = (canvasRef, gl) => {
    // Call this function when you want to clear the canvas
    if (canvasRef.current) {
      // Example: Clear the canvas using the ref
      canvasRef.current.getContext('webgl').clearColor(0, 0, 0, 1);
      canvasRef.current.getContext('webgl').clear(gl.COLOR_BUFFER_BIT);
    }
  }

  /*==================================================================*/
  export const angleBetweenVectors = (v1, v2) => {
    // Normalize the vectors (optional but recommended for stable results)
    const a = v1.clone().normalize();
    const b = v2.clone().normalize();
  
    // Compute the dot product of the two vectors
    const dotProduct = a.dot(b);
  
    // Clamp the dot product value between -1 and 1 to avoid numerical errors
    const clampedValue = Math.max(-1, Math.min(1, dotProduct));
  
    // Calculate the angle in radians
    const angleInRadians = Math.acos(clampedValue);
  
    // Optionally, convert the angle to degrees if needed
    const angleInDegrees = THREE.MathUtils.radToDeg(angleInRadians);
  
    return angleInDegrees; // or return angleInDegrees if you prefer degrees
  }
  
  export const angleBetweenPoints2D = (p1, p2) => {
    const deltaY = p2.y - p1.y;
    const deltaX = p2.x - p1.x;
  
    // Calculate the angle using Math.atan2 (handles all quadrants)
    let angleInRadians = Math.atan2(deltaY, deltaX);
  
    // Convert radians to degrees
    let angleInDegrees = angleInRadians * 180 / Math.PI;
  
    // Ensure the angle is in the range [0, 360] degrees
    if (angleInDegrees < 0) {
      angleInDegrees += 360;
    }
  
    return angleInDegrees;
  }

  /*==================================================================*/
  export const getVectorComponentsOnLine2D = (v, vLine) => {

    // Normalize the line direction vector (optional but recommended for stable results)
    const lineDirNom = vLine.clone().normalize();

    // component parallel to line
    let dotA = v.dot(lineDirNom);
    let parallelComponent = lineDirNom.clone().multiplyScalar(dotA);
    let perpendicularComponent = v.clone().sub(parallelComponent);

    let d1 = v.distanceTo(parallelComponent);
    let a1 = angleBetweenPoints2D (v, parallelComponent);

    let d2 = v.distanceTo(perpendicularComponent);
    let a2 = angleBetweenPoints2D (v, perpendicularComponent);
    
    return ({parallelComponent: parallelComponent, perpendicularComponent: perpendicularComponent, 
        lengths: [d1, d2], angles: [a1, a2]
    })

  }

  /*==================================================================*/
  export const getVector2D = (pos, length, angle) => {

    let direction = new THREE.Vector2(Math.cos(angle*Math.PI/180), Math.sin(angle*Math.PI/180));  // In 2D
    let scaledDirection = direction.multiplyScalar(length);
    let newPoint = pos.clone().add(new THREE.Vector3(scaledDirection.x, scaledDirection.y, 0));  // For 2D

    return newPoint;

  }

  /*==================================================================*/
  export const getVectorComponents2D = (length, theta, alpha) => {

    const componentAngle = theta - alpha;
    const lengthX = length*Math.cos(componentAngle*Math.PI/180);
    const thetaX = alpha; 
    const lengthY = length*Math.sin(componentAngle*Math.PI/180);
    const thetaY = alpha+90; 

    return {lengths:[lengthX,lengthY], angles:[thetaX,thetaY]};

  }

  /*=================================================================*/
  export const getApproachSeparationAngles = (theta, alpha) => {

    let fromAngle = 0;
    let toAngle = 0;

    const theta2 = (theta === 0) ? 360 : theta;

    if ((theta2 >= alpha) && (theta2 <= alpha+90)) {
      fromAngle = alpha;
      toAngle = theta;
    } else if ((theta2 >= alpha+90) && (theta2 <= alpha+180)) {
      fromAngle = theta;
      toAngle = 180+alpha;
    } else if ((theta2 >= alpha+180) && (theta2 <= alpha+270)) {
      fromAngle = 180+alpha;
      toAngle = theta;
    } else if ((theta2 >= alpha+270) && (theta2 <= alpha+360)) {
      fromAngle = theta;
      toAngle = alpha;
    } else if ((theta2 >= alpha-90) && (theta2 <= alpha)) {
      fromAngle = theta;
      toAngle = alpha;
    } 

    return {fromAngle: fromAngle, toAngle: toAngle};

  }

  /*==================================================================*/
  export const addVectors2D = (pos, vec1, vec2) => {

    const res = vec1.clone().add(vec2);
    const posRes = pos.clone().add(res);

    /*=== Take magn purely of A+B without considering position ===*/
    const magn = Math.sqrt(res.x*res.x + res.y*res.y + res.z*res.z);
    const dirn = Math.atan2(posRes.y - pos.y,posRes.x - pos.x)*180/Math.PI;

    return {res: posRes, magn: magn, dirn: dirn};

  }

  /*==================================================================*/
  export const scaleArrow2D = (obj) => {

    const vecRef = obj.ref;
    const scale = obj.scale;
    const length = (obj.length !== undefined) ? obj.length : 1;
    const arrowHeadLength = (obj.arrowHeadLength !== undefined) ? obj.arrowHeadLength : 0.2;
    
    // Scales the arrow length and then attached the tip to the scaled length
    const scale2 = (length*scale - arrowHeadLength)/(length-arrowHeadLength);
    if (vecRef.current !== undefined && vecRef.current !== null) {
      if (vecRef.current.children !== undefined && vecRef.current.children.length > 0) {
        vecRef.current.children[0].scale.x = scale2;
        vecRef.current.children[1].position.x = scale2*(1-arrowHeadLength);  
      }
    }

  }

  /*==================================================================*/
  export const scaleArrow3D = (obj) => {

    const vecRef = obj.ref;
    const coneHeight = (obj.coneHeight !== undefined) ? obj.coneHeight : 0.2;
    const startPoint = obj.startPoint;
    const endPoint = obj.endPoint;
    
    if (vecRef.current !== undefined && vecRef.current !== null) {
      if (vecRef.current.children !== undefined && vecRef.current.children.length > 0) {

        // Calculate the direction and length
        const direction = new THREE.Vector3().subVectors(endPoint, startPoint);
        const length = direction.length();        

        // Create a quaternion to rotate the vector
        const axis = new THREE.Vector3(0, 1, 0); // Default axis for the cylinder (upwards in Y direction)
        const quaternion = new THREE.Quaternion().setFromUnitVectors(axis, direction.clone().normalize());
        
        // Scales the arrow length and then attached the tip to the scaled length
        const scale = (length - coneHeight)/(1-coneHeight);

        vecRef.current.children[0].visible = (length > coneHeight);
        vecRef.current.children[1].visible = (length > coneHeight);

        vecRef.current.children[0].scale.y = scale;  // Assuming the coneHeight is 0.2
        vecRef.current.children[0].position.y = (length - coneHeight)/2;  // Assuming the coneHeight is 0.2

        vecRef.current.children[1].position.set(0, length - coneHeight, 0);  // Move the cone to the end

        vecRef.current.quaternion.copy(quaternion);
        vecRef.current.position.copy(startPoint);

      }
    }

  }

  /*==================================================================*/
  export const updateAngle = (obj) => {

    const ref = obj.ref;
    const radius = (obj.radius !== undefined) ? obj.radius : 1;
    const fromAngle = Math.round(obj.fromAngle);
    const toAngle = Math.round(obj.toAngle);
    const numVertices = (obj.numVertices !== undefined) ? obj.numVertices : 36+2;
    const angleInc = (obj.angleInc !== undefined) ? obj.angleInc : 15;
    
    let idx = 0;

    if (ref.current === undefined || ref.current.geometry.attributes.position === undefined) {
      return;
    } 
    
    ref.current.geometry.attributes.position.array[idx++] = 0;
    ref.current.geometry.attributes.position.array[idx++] = 0;
    ref.current.geometry.attributes.position.array[idx++] = 0;  

    const numPoints = Math.ceil(Math.abs(toAngle-fromAngle)/angleInc) + 1;

    for (let i = 0; i < numPoints; i++) {
      const angle = (fromAngle + i*angleInc) > toAngle ? toAngle : (fromAngle + i*angleInc);        
      ref.current.geometry.attributes.position.array[idx++] = radius * Math.cos(angle * Math.PI/180);
      ref.current.geometry.attributes.position.array[idx++] = radius * Math.sin(angle * Math.PI/180);
      ref.current.geometry.attributes.position.array[idx++] = 0;
    }

    ref.current.geometry.attributes.position.array[idx++] = 0;
    ref.current.geometry.attributes.position.array[idx++] = 0;
    ref.current.geometry.attributes.position.array[idx++] = 0;  

    //=== Place rest of the points back at (0,0,0) ===*
    while(idx < numVertices*3) {
      ref.current.geometry.attributes.position.array[idx++] = 0;
      ref.current.geometry.attributes.position.array[idx++] = 0;
      ref.current.geometry.attributes.position.array[idx++] = 0;  
    }

    ref.current.geometry.attributes.position.needsUpdate = true;    

    if (ref.current.children.length > 0) {
      ref.current.children[0].position.x = (radius+0.3) * Math.cos((fromAngle+toAngle)/2 * Math.PI/180);
      ref.current.children[0].position.y = (radius+0.3) * Math.sin((fromAngle+toAngle)/2 * Math.PI/180);
    }

  }
  
  /*========== Notes Header ================*/
  export const notesHeaderJsx = (header) => {
    return (
      <h2>{header}</h2>
    )
  }

  /*========== Notes Listing ================*/
  export const notesListJsx = (listArr) => {

    return (
      <div>
        <ul>
          {
            listArr.map((elem,index) => {
              return (
                <li key={index}>{elem}</li>
              )
            })
          }
        </ul>
      </div>
    )

  }

  /*==================================================================*/
  export const arrowVectorDisplay = (ref, labelRef, tf) => {

    if (ref.current) {
      ref.current.visible = tf;
      ref.current.children[0].visible = tf;
      ref.current.children[1].visible = tf;
    }

    if (labelRef.current) {
      labelRef.current.style.display = (tf) ? 'block' : 'none';
    }

  }

  /*==================================================================*/
  export const arrowCurvedVectorDisplay = (ref, labelRef, tf) => {

    if (ref.current && labelRef.current) {
      ref.current.visible = tf;
      ref.current.children[0].visible = tf;
      ref.current.children[1].visible = tf;
      if (labelRef !== undefined && labelRef.current) {
        labelRef.current.style.display = (tf) ? 'block' : 'none';
      }  
    }

  }

  /*==================================================================*/
  export const arrow3DVectorDisplay = (ref, labelRef, tf) => {

    if (ref.current && labelRef.current) {
      ref.current.visible = tf;
      ref.current.children[0].visible = tf;
      ref.current.children[1].visible = tf;
      if (labelRef.current) {
        labelRef.current.style.display = (tf) ? 'block' : 'none';
      }  
    }

  }

  /*==================================================================*/
  export const angleDisplay = (ref, labelRef, tf) => {

    if (ref.current && labelRef.current) {
      ref.current.visible = tf;
      if (labelRef.current) {
        labelRef.current.style.display = (tf) ? 'block' : 'none';
      }  
    }

  }

  /*==================================================================*/
  export const boxDisplay = (ref, labelRef, tf) => {

    if (ref.current && labelRef.current) {
      ref.current.visible = tf;
      if (labelRef.current) {
        labelRef.current.style.display = (tf) ? 'block' : 'none';
      }  
    }

  }

  /*==================================================================*/
  export const ballDisplay = (ref, labelRef, tf) => {

    if (ref.current) {
      ref.current.visible = tf;
    }

    if (labelRef.current) {
      labelRef.current.style.display = (tf) ? 'block' : 'none';
    }

  }

  /*==================================================================*/
  export const dimensionDisplay = (ref, labelRef, tf) => {

    ref.current.visible = tf;
    ref.current.children[0].visible = tf;
    if (labelRef.current) {
      labelRef.current.style.display = (tf) ? 'block' : 'none';
    }

    ref.current.children[1].visible = tf;
    ref.current.children[2].visible = tf;

  }

  /*==================================================================*/
  export const dotDisplay = (ref, labelRef, tf) => {

    ref.current.visible = tf;
    if (labelRef.current) {
      labelRef.current.style.display = (tf) ? 'block' : 'none';
    }

  }

  /*==================================================================*/
  export const cylinderDisplay = (ref, labelRef, tf) => {

    ref.current.children[0].visible = tf;
    if (labelRef.current) {
      labelRef.current.style.display = (tf) ? 'block' : 'none';
    }
    ref.current.visible = tf;

  }

  /*==================================================================*/
  export const tensionVectorRotate = (ref, angle) => {
    if (ref.current && ref.current.children.length > 0) {
      ref.current.children[0].rotation.z = angle*Math.PI/180;
      ref.current.children[1].rotation.z = angle*Math.PI/180;  
    }
  }

  /*==================================================================*/
  export const forceVectorRotate = (ref, angle) => {
    if (ref.current ) {
      ref.current.rotation.z = angle*Math.PI/180;
    }
  }

  /*==================================================================*/
  export const setVectorOpacity = (ref, opacity) => {
    if (ref.current) {
      ref.current.children[0].material.opacity = opacity;
      ref.current.children[1].material.opacity = opacity;
    }
  }

  /*==================================================================*/
  export const setPulleyStringLength = (ref, axisArray, initLength, delta, pulleyScale) => {

    if (!ref.current) return;
    
    if (axisArray[0] === 'x') {
      ref.current.children[3].scale.x = Math.abs((initLength+(delta/pulleyScale))/initLength);
    } else {
      ref.current.children[3].scale.y = Math.abs((initLength+(delta/pulleyScale))/initLength);
    }

    if (axisArray[1] === 'x') {
      ref.current.children[4].scale.x = Math.abs((initLength-(delta/pulleyScale))/initLength);
    } else {
      ref.current.children[4].scale.y = Math.abs((initLength-(delta/pulleyScale))/initLength);
    }

  }

  /*==================================================================*/
  export const setInnerHtml = (labelRef, label, subscript) => {

    if (labelRef.current) {
      labelRef.current.innerHTML = `<div style="font-size: 20px; padding: 2px;"> ${label}<sub style="font-size: 12px;">${subscript}</sub> </div>`;								
    }

  }

  /*==================================================================*/
  export const positionBlockOnIncline = (ref, startPosition, posIncline, theta, boxHeight) => {
    
    ref.current.position.x = startPosition.x + posIncline*Math.cos(theta*Math.PI/180) - (boxHeight/2)*Math.sin(theta*Math.PI/180);
    ref.current.position.y = startPosition.y + posIncline*Math.sin(theta*Math.PI/180) + (boxHeight/2)*Math.cos(theta*Math.PI/180);
    ref.current.rotation.z = theta*Math.PI/180;

  }

  /*==================================================================*/
  export const getBlockPointsOnIncline = (startPosition, posIncline, theta, boxLength, boxHeight) => {

    const points = [
      new THREE.Vector3(boxLength/2, 0, startPosition.z),
      new THREE.Vector3(boxLength/2, boxHeight/2, startPosition.z),
      new THREE.Vector3(0, boxHeight/2, startPosition.z),
      new THREE.Vector3(-boxLength/2, boxHeight/2, startPosition.z),
      new THREE.Vector3(-boxLength/2, 0, startPosition.z), 
      new THREE.Vector3(-boxLength/2, -boxHeight/2, startPosition.z),
      new THREE.Vector3(0, -boxHeight/2, startPosition.z),
      new THREE.Vector3(boxLength/2, -boxHeight/2, startPosition.z),
    ];

    const rotationMatrix = new THREE.Matrix4().makeRotationZ(theta*Math.PI/180);    

    const blockPosition = new THREE.Vector3(
      startPosition.x + posIncline*Math.cos(theta*Math.PI/180) - (boxHeight/2)*Math.sin(theta*Math.PI/180),
      startPosition.y + posIncline*Math.sin(theta*Math.PI/180) + (boxHeight/2)*Math.cos(theta*Math.PI/180),
      startPosition.z
    );

    const rotatedPoints = points.map((point) => point.clone().applyMatrix4(rotationMatrix).add(blockPosition));

    return(rotatedPoints);
      
  }

  /*==================================================================*/
  export const getBlockPoints = (blockRef, theta, boxLength, boxHeight) => {

    const points = [
      new THREE.Vector3(boxLength/2, 0, 0),
      new THREE.Vector3(boxLength/2, boxHeight/2, 0),
      new THREE.Vector3(0, boxHeight/2, 0),
      new THREE.Vector3(-boxLength/2, boxHeight/2, 0),
      new THREE.Vector3(-boxLength/2, 0, 0), 
      new THREE.Vector3(-boxLength/2, -boxHeight/2, 0),
      new THREE.Vector3(0, -boxHeight/2, 0),
      new THREE.Vector3(boxLength/2, -boxHeight/2, 0),
    ];

    const rotationMatrix = new THREE.Matrix4().makeRotationZ(theta*Math.PI/180);    

    const rotatedPoints = points.map((point) => point.clone().applyMatrix4(rotationMatrix).add(blockRef.current.position));

    return(rotatedPoints);
      
  }

  /*==================================================================*/
  export const getRotatedOffset = (point, position, theta) => {
    // Convert offset to absolute position
    const absolute = new THREE.Vector3().addVectors(point, position);

    // Create rotation matrix around Z-axis
    const rotationMatrix = new THREE.Matrix4().makeRotationZ(theta * Math.PI / 180);

    // Apply rotation around the position
    const translated = absolute.clone().sub(position); // move to origin
    const rotated = translated.applyMatrix4(rotationMatrix); // rotate
    const finalRelative = rotated; // still relative to origin

    return finalRelative; // rotated offset from position
  };

  /*==================================================================*/
  export const setSpringLength = (springRef, springGeometryRef, deltaArr, obj) => {

    if (!springRef.current) return;
    if (!springGeometryRef.current) return;

    const position = (obj.position !== undefined) ? obj.position : [0,0,0];
    const length = (obj.length !== undefined) ? obj.length : 1;
    const axis = (obj.axis !== undefined) ? obj.axis : 1;
    
    if (springGeometryRef) {
      springGeometryRef.current.scale.x = (length+deltaArr[0]+deltaArr[1])/length;      
      springRef.current.position.x = position[0]; 
      springRef.current.position.y = position[1]; 
      if (deltaArr[0] !== 0) {
        // Place the sprint to the left displacement
        // Left Dot gets moves along with the springRef
        if (axis === 1) {
          springRef.current.position.x = position[0] - deltaArr[0]; 
        } else {
          springRef.current.position.y = position[1] + deltaArr[0]; 
        }
      } else {
        if (axis === 1) {
          springRef.current.position.x = position[0]; 
        } else {
          springRef.current.position.y = position[1]; 
        }
      }
      springRef.current.children[2].position.x = springRef.current.children[1].position.x + length*springGeometryRef.current.scale.x;
/*
      if (deltaArr[1] !== 0) {
        // Move the Right Dot
        if (axis === 1) {
          springRef.current.children[2].position.x = springRef.current.children[1].position.x + length*springGeometryRef.current.scale.x;
        } else {
          springRef.current.children[2].position.x = springRef.current.children[1].position.x + length*springGeometryRef.current.scale.x;
        }
      }
*/        
    }

  }

  /*==================================================================*/
  export const setBobStringPosition = (bobRef, basePoint, stringLength, angle) => {

    bobRef.current.children[0].position.x = basePoint[0] + stringLength*Math.cos(angle*Math.PI/180);
    bobRef.current.children[0].position.y = basePoint[1] + stringLength*Math.sin(angle*Math.PI/180);
    bobRef.current.children[1].rotation.z = (angle+90)*Math.PI/180;

  }

  /*==================================================================*/
  export const findTangentPoints = (circleCenter, radius, externalPoint) => {

    const { x: xc, y: yc } = circleCenter;
    const { x: xp, y: yp } = externalPoint;

    // Vector CP
    const dx = xp - xc;
    const dy = yp - yc;
    
    // Distance squared
    const d2 = dx * dx + dy * dy;
    const d = Math.sqrt(d2);

    if (d < radius) {
        console.log("Point is inside the circle, no tangents exist.");
        return null;
    }

    // Angle between CP and tangent
    const theta = Math.asin(radius / d);
    
    // Angle of CP vector
    const alpha = Math.atan2(dy, dx);

    // Tangent angles
    const beta1 = alpha + theta;
    const beta2 = alpha - theta;

    // Compute tangent points
    const t1 = { x: xc + radius * Math.cos(beta1), y: yc + radius * Math.sin(beta1) };
    const t2 = { x: xc + radius * Math.cos(beta2), y: yc + radius * Math.sin(beta2) };

    return [t1, t2];
}

  /*==================================================================*/
  export const setBankedGeometry = (ref, width, angle) => {

    const numPoints = ref.current.geometry.attributes.position.array.length;

    // The outer radius points have to be raised. Only the z-axis
    for (var xPoints=0; xPoints<numPoints/(2*3); xPoints++) {
      ref.current.geometry.attributes.position.array[numPoints/2 + 3*xPoints + 2] = width*Math.sin(angle*Math.PI/180);
    }

    ref.current.geometry.getAttribute("position").needsUpdate = true;    

  }

  /*==================================================================*/
  export const setSemiCircleGeometry = (ref, radius, fromAngle, toAngle) => {

    const numPoints = ref.current.geometry.attributes.position.array.length/3;
    const delta = (toAngle-fromAngle)/(numPoints-1);

    let index = 0;
    for (let theta = fromAngle; theta <= toAngle; theta+=delta) {
      ref.current.geometry.attributes.position.array[index*3+0] = radius*Math.cos(theta*Math.PI/180);
      ref.current.geometry.attributes.position.array[index*3+1] = radius*Math.sin(theta*Math.PI/180);
      index++;
    }
  
    ref.current.geometry.getAttribute("position").needsUpdate = true;    

  }

  /*==================================================================*/
  export const setCircleGeometry = (ref, radius) => {

    const numPoints = ref.current.geometry.attributes.position.array.length/3;
    const delta = 360/numPoints;

    let index = 0;
    for (let theta = 0; theta <= 360; theta+=delta) {
      ref.current.geometry.attributes.position.array[index*3+0] = radius*Math.cos(theta*Math.PI/180);
      ref.current.geometry.attributes.position.array[index*3+1] = radius*Math.sin(theta*Math.PI/180);
      index++;
    }
  
    ref.current.geometry.getAttribute("position").needsUpdate = true;    

  }

  /*==================================================================*/
  export const setParabolicPath = (ref, obj) => {

    const startVec = obj.startVec;
    const endVec = obj.endVec;
    const height = Math.tan((obj.theta * Math.PI) / 180); // adjust curve height via angle    

    for (let i = 0; i <= obj.segments; i++) {
      const t = i / obj.segments;
      const x = THREE.MathUtils.lerp(startVec.x, endVec.x, t);
      const y = startVec.y + 4 * height * t * (1 - t);

      if (ref.current) {
        ref.current.children[0].geometry.attributes.position.array[3*i] = x;
        ref.current.children[0].geometry.attributes.position.array[3*i+1] = y;
      }
      
    }

    if (ref.current) {
      ref.current.children[0].geometry.getAttribute("position").needsUpdate = true;    
    }

  }

  /*==================================================================*/
  export const getPositionOnParabola = (obj) => {

    const height = Math.tan((obj.theta * Math.PI) / 180); // adjust curve height via angle
    const t = (obj.pos - obj.initX)/(obj.finalX - obj.initX);
    const y = obj.startY + 4 * height * t * (1 - t);

    return {y: y};
  }

  /*==================================================================*/
  export const getPositionInShapeArray = (positionFrac, distancePointsArray, dotRefArray) => {

    const totalDistance = distancePointsArray.reduce((acc, num) => acc + num, 0);

    // Build the cumulative distance array
    const cumulativeDistance = distancePointsArray.reduce((acc, num, i) => {
      const sum = (acc[i - 1] || 0) + num;
      acc.push(sum);
      return acc;
    }, []);

    const currentPos = positionFrac * totalDistance;

    // Find the active segment index
    let index = 0;
    for (let i = 0; i < cumulativeDistance.length; i++) {
      if (currentPos <= cumulativeDistance[i]) {
        index = i;
        break;
      }
    }

    const prevCumulative = index === 0 ? 0 : cumulativeDistance[index - 1];
    const position = currentPos - prevCumulative;
    const activeDot = dotRefArray[index];

    return { activeDot, position, index };
}

  /*==================================================================*/
  export const makeMaterialLightableInGltf = (ref) => {

    if (ref.current) {
      ref.current.traverse((child) => {
        if (child.isMesh) {
          const oldMat = child.material
          child.material = new THREE.MeshStandardMaterial({
            map: oldMat.map || null,
            color: oldMat.color || new THREE.Color('white'),
          })
        }
      })
    }    

  }
