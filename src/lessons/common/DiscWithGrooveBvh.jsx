import React, { forwardRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import {computeBoundsTree, disposeBoundsTree, acceleratedRaycast} from 'three-mesh-bvh';
import { Brush, Evaluator, SUBTRACTION } from 'three-bvh-csg';

THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree
THREE.Mesh.prototype.raycast = acceleratedRaycast

const DiscWithGroove = forwardRef((props, ref) => {

  const position = (props.position !== undefined) ? props.position : [0,0,0];
  const rotation = (props.rotation !== undefined) ? props.rotation : [0,0,0];
  const scale = (props.scale !== undefined) ? props.scale : 1;
  const color = (props.color !== undefined) ? props.color : "#d6d6c2";
  const visible = (props.visible !== undefined) ? props.visible : true;
  const opacity = (props.opacity !== undefined) ? props.opacity : 1;  
  const discHeight = (props.discHeight !== undefined) ? props.discHeight : 0.3;  
  const grooveDepth = (props.grooveDepth !== undefined) ? props.grooveDepth : 0.2;  

  const transparent = (opacity < 1) ? true : null;

  const [result, setResult] = useState()  

  useEffect(() => {

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(2, 2, discHeight, 64),
      new THREE.MeshStandardMaterial({ color: 'orange' })
    );
    disc.rotation.x = Math.PI / 2; // Rotate to lie flat
    //disc.geometry.computeBoundsTree();
    disc.updateMatrixWorld();
    
    // Create the groove mesh
    const groove = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, grooveDepth, 4.2),
      new THREE.MeshStandardMaterial({ color: 'gray' })
    );

  // Position the groove to rest on top of the disc surface
  //groove.position.y = discHeight / 2 - grooveDepth / 2 ; // sits inside top face
  groove.position.y = 1;
  //groove.geometry.computeBoundsTree();
  groove.updateMatrixWorld();

  const evaluator = new Evaluator();
  evaluator.attributes = ["position", "normal"];  

  // Convert to CSG brushes
  const discBrush = new Brush(disc.geometry);
  discBrush.applyMatrix4(disc.matrixWorld);

  const grooveBrush = new Brush(groove.geometry);
  //grooveBrush.position.y += 0.5;
  grooveBrush.applyMatrix4(groove.matrixWorld);

  // Subtract the groove from the disc
  const result = evaluator.evaluate(discBrush, grooveBrush, SUBTRACTION);

  // Create mesh from result
  const resultMesh = new THREE.Mesh(
    result.geometry,
    new THREE.MeshStandardMaterial({ color, opacity, transparent })
  );

  resultMesh.position.set(...position);
  resultMesh.rotation.set(...rotation);
  resultMesh.scale.setScalar(scale);

  setResult(resultMesh);

    
    // Cleanup
    return () => {
      resultMesh.geometry.dispose()
    }
  }, [])

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale} visible={visible}>
      {result && <primitive object={result} />}    
    </group>    
  );
});

export default DiscWithGroove;
