import React, { useEffect, useRef } from 'react';
//import MathJax from 'mathjax';

const MathJaxComponent = ({ formula }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (window.MathJax) {
      window.MathJax.Hub.Queue(["Typeset", window.MathJax.Hub, containerRef.current]);
    } else {
      const script = document.createElement('script');
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/mathjax/3.2.2/MathJax.js?config=TeX-MML-AM_CHTML";
      script.async = true;
      script.onload = () => {
        window.MathJax.Hub.Queue(["Typeset", window.MathJax.Hub, containerRef.current]);
      };
      document.head.appendChild(script);
    }
  }, [formula]);

  return (
    <div ref={containerRef}>
      {formula}
    </div>
  );
};

export default MathJaxComponent;
