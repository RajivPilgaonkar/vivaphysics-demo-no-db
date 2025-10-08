import React, {useEffect, useState} from 'react';
import { useDispatch } from 'react-redux';
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from 'three';
import { setParamValues} from '../../../actions';
import Lines from '../../common/Lines';
import Arrow2D from '../../common/Arrow2D';
import Axis2D from '../../common/Axis2D';
import Dot from '../../common/Dot';
import Dimension from '../../common/Dimension';
import Angle from '../../common/Angle';
import LineDashed from '../../common/LineDashed';
import Caption from '../../common/Caption';
import Formula from '../../common/Formula';
import Stone from '../../common/Stone';
import Ball from '../../common/Ball';
import Box from '../../common/Box';
import Label from '../../common/Label';
import BoxFloor from '../../common/BoxFloor';
import {MathJaxContext} from 'better-react-mathjax'
import {MathJax} from 'better-react-mathjax'

function Lesson_2 () {

  // use this to write to the redux store
  const dispatch = useDispatch();

  // Save into Redux Store
  dispatch(setParamValues({
    formula: `\\( E = mc^3 * \\textcolor{red}\\alpha_n \\)`,
  }));

  let formula = `\\( E = mc^3 * \\textcolor{red}\\alpha_n \\)`;
    
  //**********************************************************/
  return (
    <>
      {1===2 &&
        <mesh>
          <boxGeometry />
          <meshStandardMaterial color="#99bbff" />
        </mesh>
      }
      {1===2 && <Dot position={[3,1,0]} color={'#99bbff'} hasLabel={false} radius={0.2} opacity={1}></Dot>}

      {1===2 && <Lines points={[[0,0,0],[2,0,0],[2,3,0]]} color={'#9944d6'} lineWidth={4}></Lines>}
      {1===2 && <Arrow2D opacity={0.9} origin={[3,0,0]} scale={3} theta={0} color={'#66ffcc'} hasLabel={true} labelRTheta={[-1.3,20]} labelDiv={<div>Victory</div>}> </Arrow2D>}
      {1===2 &&
        <Axis2D origin={[0,0,0]} scale={2} theta={30} color={'#66ffcc'} hasLabel={[true,true]} labelRTheta={[[0.5,-90],[0.5,90]]} opacity={0.3}
          labelDiv={[<>
            <div style={{display: 'flex', flexDirection: 'column', color: 'blue', alignItems: 'center'}}>X<div style={{color: 'red'}}>Displacement</div></div></>,
            <div style={{display: 'flex', flexDirection: 'column', color: 'blue', alignItems: 'center'}}>Y<div style={{color: 'red'}}>Time</div></div>]}> 
          </Axis2D>
      }
      {1===2 && <Dimension origin={[2,0,0]} scale={2} theta={0} color={'#66ffcc'} hasLabel={true} /*labelRTheta={[-1.3,20]}*/ labelDiv={<div>Victory</div>}> </Dimension>}
      {1===2 && <Label position={[3,2,0]} labelDiv={<div>Hello</div>}></Label>}
      {1===2 && <Angle fromTheta={-10} toTheta={30} opacity={0.9} scale={1} radius={0.5} hasLabel={true} labelDiv={<div>T</div>}> </Angle>}
      {1===2 && <LineDashed origin={[2,0,0]} color={'white'} lineWidth={0.04} angle={0} scale={3} labelStyle={{background: 'none', color: 'white'}} hasLabel={true} labelDiv={<div>T</div>}></LineDashed>}
      {1===2 &&
      <Caption 
        position={[0,0,0]} 
        minWidth={600}
        center={true}
        headerDiv={<div style={{color: '#0033cc', fontSize: 24}}><strong>Projectiles</strong></div>}
        labelDiv={
          [
            <div style={{fontSize: 20}}>The highest point of a projectile has no 'Y' velocity</div>,
            <div style={{fontSize: 20}}>The 'X' velocity remains constant --- &alpha;</div>,
            <MathJaxContext><div style={{color: 'black', fontSize: 24}}><MathJax>{formula}</MathJax></div></MathJaxContext>
          ]}
      />
      }
      {
      <>
      <Stone position={[-8,-2.75,0]} scale={0.1} opacity={1}></Stone>
      <Ball position={[7,0,0]} scale={0.1} opacity={1} color={'#85e085'} hasLabel={true} labelDiv={<div>B</div>}></Ball>
      <Box position={[5,1,0]} scale={1} color={'#ffad33'} hasLabel={true} labelDiv={<div>C</div>} opacity={1}></Box>
      <BoxFloor ></BoxFloor>
      </>
      }

      {
      <Formula
        position={[0,0,0]} 
        minWidth={600}
        center={true}
        style={{background: 'none'}}
        labelDiv={
          [
            <MathJaxContext><div style={{color: 'white', fontSize: 24}}><MathJax>{formula}</MathJax></div></MathJaxContext>,
            <MathJaxContext><div style={{color: 'blue', fontSize: 24}}><MathJax>{formula}</MathJax></div></MathJaxContext>
          ]}
      />
      }

    </>
  );
};

export default Lesson_2;
