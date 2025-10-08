import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import Animation from './Animation'
import {MathJaxContext} from 'better-react-mathjax'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <MathJaxContext>
        <Animation/>
      </MathJaxContext>
    </>
  )
}

export default App
