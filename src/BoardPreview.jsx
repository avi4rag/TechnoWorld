import React, { useEffect, useRef } from 'react';

// Render a small one-bit text mask, then sample it onto a circular LED grid.
export default function BoardPreview({message, color, pitch, direction, speed, paused}) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const mask = document.createElement('canvas');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, last = 0, offset = 0, visible = true;
    let cols, rows, size, width, height, texture, glyphWidth;
    function resize(){
      width = Math.max(1,canvas.clientWidth); height = Math.max(1,canvas.clientHeight);
      const ratio = Math.min(window.devicePixelRatio || 1,2);
      canvas.width = width * ratio; canvas.height = height * ratio;
      ctx.setTransform(ratio,0,0,ratio,0,0);
      size = 2.1 + Number(pitch) * 0.48;
      cols = Math.ceil(width/size); rows = Math.ceil(height/size);
      const h = Math.max(7, Math.min(Math.floor(rows*.64), Math.round(cols/7)));
      let m = mask.getContext('2d',{willReadFrequently:true});
      const font = 'bold '+h+'px monospace';
      m.font = font;
      glyphWidth = Math.max(1, Math.ceil(m.measureText(message || ' ').width)+2);
      mask.width = glyphWidth; mask.height = rows;
      m.font=font; m.fillStyle='white'; m.textBaseline='middle';
      m.fillText(message,0,rows*.52);
      texture=m.getImageData(0,0,glyphWidth,rows).data;
      draw();
    }
    function draw(){
      const css=getComputedStyle(canvas);
      ctx.fillStyle=css.getPropertyValue('--board-bg').trim() || '#101318';
      ctx.fillRect(0,0,width,height);
      const period=glyphWidth+Math.round(cols*.35);
      const shift=Math.floor(offset);
      for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
        const pixel=((x+shift+period*10)%period+period)%period;
        const on=pixel<glyphWidth && texture[(y*glyphWidth+pixel)*4+3]>90;
        ctx.fillStyle=on?color:css.getPropertyValue('--board-idle').trim() || '#24282d';
        ctx.beginPath();ctx.arc((x+.5)*size,(y+.5)*size,size*.36,0,Math.PI*2);ctx.fill();
      }
    }
    function tick(t){
      if(visible && !paused && !reduced.matches && t-last>=50){
        offset+=(direction==='left'?1:-1)*Number(speed)*Math.min(100,t-last)/1000;
        last=t;draw();
      }
      if(visible && !paused && !reduced.matches)frame=requestAnimationFrame(tick);
    }
    function restart(){cancelAnimationFrame(frame);last=performance.now();if(visible&&!paused&&!reduced.matches)frame=requestAnimationFrame(tick)}
    const ro=new ResizeObserver(resize);ro.observe(canvas);
    const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;restart()});io.observe(canvas);
    reduced.addEventListener('change',restart);
    resize();restart();
    return ()=>{cancelAnimationFrame(frame);ro.disconnect();io.disconnect();reduced.removeEventListener('change',restart)};
  },[message,color,pitch,direction,speed,paused]);
  return <canvas ref={canvasRef} role="img" aria-label={'LED board preview displaying '+message} />;
}
