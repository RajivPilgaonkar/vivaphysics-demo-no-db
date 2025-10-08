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
  