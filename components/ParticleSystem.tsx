import React, { useRef, useImperativeHandle, forwardRef, useEffect } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  decay: number;
  rotation: number;
  rotationSpeed: number;
}

export interface ParticleSystemHandle {
  explode: (x: number, y: number, color: string, amount?: number) => void;
}

interface Props {
  width: number;
  height: number;
}

export const ParticleSystem = forwardRef<ParticleSystemHandle, Props>(({ width, height }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number>(0);

  // Expose the explode method to the parent
  useImperativeHandle(ref, () => ({
    explode: (x, y, color, amount = 12) => {
      for (let i = 0; i < amount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 2; // Slightly faster explosion
        particlesRef.current.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 9 + 4, 
          color: color,
          life: 1.0,
          decay: Math.random() * 0.02 + 0.015,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.4,
        });
      }
    }
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // Update and draw particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        
        // Physics
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.4; // Gravity
        p.rotation += p.rotationSpeed;
        p.life -= p.decay;
        p.size *= 0.96; // Shrink slightly faster

        if (p.life <= 0 || p.size < 0.5) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        // Draw with rotation
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        
        // Draw centered square
        ctx.beginPath();
        ctx.roundRect(-p.size/2, -p.size/2, p.size, p.size, 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.globalAlpha = 1.0;
      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="absolute inset-0 pointer-events-none z-20"
      style={{ width, height }}
    />
  );
});

ParticleSystem.displayName = 'ParticleSystem';
