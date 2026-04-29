import { useEffect, useMemo, useRef } from 'react';
import { ROLE_THEME } from '../../utils/roleTheme';

export default function AnimatedBackground({ role = 'default' }) {
  const canvasRef = useRef(null);
  const colors = useMemo(() => ROLE_THEME[role]?.gradients || ROLE_THEME.default.gradients, [role]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animId = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * window.devicePixelRatio);
      canvas.height = Math.floor(h * window.devicePixelRatio);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const orbs = Array.from({ length: 18 }, (_v, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 40 + Math.random() * 120,
      dx: (Math.random() - 0.5) * 0.6,
      dy: (Math.random() - 0.5) * 0.6,
      color: colors[i % colors.length],
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.01 + Math.random() * 0.02
    }));

    const bubbles = Array.from({ length: 25 }, () => ({
      x: Math.random() * w,
      y: h + Math.random() * 200,
      r: 4 + Math.random() * 16,
      speed: 0.4 + Math.random() * 0.8,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.02 + Math.random() * 0.03,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    const drawSparkle = (x, y, size, alpha, rotation) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      for (let s = 0; s < 4; s += 1) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(size * 0.6, size * 1.6);
        ctx.lineTo(0, size * 3.1);
        ctx.lineTo(-size * 0.6, size * 1.6);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, `${colors[0]}ee`);
      grad.addColorStop(0.5, `${colors[1]}cc`);
      grad.addColorStop(1, `${colors[2]}ee`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Orbs
      for (const o of orbs) {
        o.pulse += o.pulseSpeed;
        const pulseR = o.r + Math.sin(o.pulse) * 15;
        const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, pulseR);
        g.addColorStop(0, `${o.color}55`);
        g.addColorStop(0.5, `${o.color}22`);
        g.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(o.x, o.y, pulseR, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();

        o.x += o.dx;
        o.y += o.dy;
        if (o.x < -o.r) o.x = w + o.r;
        if (o.x > w + o.r) o.x = -o.r;
        if (o.y < -o.r) o.y = h + o.r;
        if (o.y > h + o.r) o.y = -o.r;
      }

      // Bubbles
      for (const b of bubbles) {
        b.wobble += b.wobbleSpeed;
        b.y -= b.speed;
        b.x += Math.sin(b.wobble) * 0.5;
        if (b.y < -b.r * 2) {
          b.y = h + b.r;
          b.x = Math.random() * w;
        }

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = `${b.color}88`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fill();
      }

      // Sparkles
      const t = Date.now() * 0.001;
      for (let i = 0; i < 8; i += 1) {
        const sx = (Math.sin(t * 0.7 + i * 1.3) * 0.5 + 0.5) * w;
        const sy = (Math.cos(t * 0.5 + i * 0.9) * 0.5 + 0.5) * h;
        const ss = 1 + Math.sin(t * 2 + i) * 0.5;
        drawSparkle(sx, sy, ss * 6, 0.35 + Math.sin(t + i) * 0.25, t + i);
      }

      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [colors]);

  return <canvas ref={canvasRef} className="sep-canvas" aria-hidden="true" />;
}

