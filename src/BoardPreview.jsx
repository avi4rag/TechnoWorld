import React, { useEffect, useRef } from 'react';

// Rasterise type into a one-bit mask. Prepaint the unlit grid once per resize.
export default function BoardPreview({ message, color, pitch, direction, speed, paused }) {
  const canvasRef = useRef(null);
  const offset = useRef(0);
  useEffect(() => {
    offset.current = 0;
  }, [message, pitch]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const idle = document.createElement('canvas');
    const mask = document.createElement('canvas');
    const letters = mask.getContext('2d', { willReadFrequently: true });
    const grid = idle.getContext('2d');
    let frame, last;
    let cols, rows, size, width, height, texture, period, x0, y0;

    function resize() {
      width = Math.max(1, canvas.clientWidth);
      height = Math.max(1, canvas.clientHeight);
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      idle.width = canvas.width = width * ratio;
      idle.height = canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      grid.setTransform(ratio, 0, 0, ratio, 0, 0);

      size = (2.1 + pitch * 0.48) * Math.max(0.45, Math.min(1.3, width / 460));
      cols = Math.max(1, Math.floor(width / size));
      rows = Math.max(1, Math.floor(height / size));
      x0 = (width - (cols - 1) * size) / 2;
      y0 = (height - (rows - 1) * size) / 2;

      grid.fillStyle = '#060709';
      grid.fillRect(0, 0, width, height);
      grid.fillStyle = '#222325';
      grid.beginPath();
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const cx = x0 + x * size;
          const cy = y0 + y * size;
          grid.moveTo(cx + size * 0.34, cy);
          grid.arc(cx, cy, size * 0.34, 0, Math.PI * 2);
        }
      }
      grid.fill();
      const fontSize = Math.max(8, Math.min(Math.floor(rows * 0.78), Math.floor(cols / 8.7)));
      // Allow one or more dark LED columns between glyphs, even on small screens.
      function setType() {
        letters.font = 'bold ' + fontSize + 'px monospace';
        letters.letterSpacing = Math.max(1, fontSize * 0.09) + 'px';
      }
      setType();
      const glyphs = letters.measureText(message);
      mask.width = Math.max(1, Math.ceil(glyphs.width) + 2);
      mask.height = rows;
      setType();
      letters.fillStyle = 'white';
      const baseline = (rows + glyphs.actualBoundingBoxAscent - glyphs.actualBoundingBoxDescent) / 2;
      letters.fillText(message, 1, Math.round(baseline));
      texture = letters.getImageData(0, 0, mask.width, rows).data;
      period = Math.max(cols, mask.width) + Math.floor(cols / 4);
      draw();
    }

    function draw() {
      ctx.drawImage(idle, 0, 0, width, height);
      const shift = Math.floor(offset.current) - Math.max(0, Math.floor((cols - mask.width) / 2));
      ctx.beginPath();
      for (let x = 0; x < cols; x++) {
        const pixel = ((x + shift) % period + period) % period;
        if (pixel >= mask.width) continue;
        for (let y = 0; y < rows; y++) {
          if (texture[(y * mask.width + pixel) * 4 + 3] <= 109) continue;
          const cx = x0 + x * size;
          const cy = y0 + y * size;
          ctx.moveTo(cx + size * 0.37, cy);
          ctx.arc(cx, cy, size * 0.37, 0, Math.PI * 2);
        }
      }
      ctx.save();
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = size * 1.25;
      ctx.fill();
      ctx.restore();
    }

    function tick(now) {
      const previous = Math.floor(offset.current);
      offset.current += (direction === 'left' ? 1 : -1) * speed * Math.min(100, now - last) / 1000;
      last = now;
      if (previous !== Math.floor(offset.current)) draw();
      frame = requestAnimationFrame(tick);
    }

    const resizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (entry.isIntersecting && !paused) frame = requestAnimationFrame(tick);
    });
    resize();
    resizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, [message, color, pitch, direction, speed, paused]);

  return <canvas ref={canvasRef} role="img" aria-label={'LED board preview displaying ' + message} />;
}
