import { useEffect, useRef } from 'react';
import type { Particle } from '../types';

const FFT_SIZE = 2048; // Higher for more frequency resolution
const PARTICLE_COUNT = 150;

// Color utility
const hsvToRgb = (h: number, s: number, v: number): string => {
  let r: number, g: number, b: number;
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  switch (i % 6) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    case 5: r = v; g = p; b = q; break;
    default: r=g=b=0; break;
  }
  return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
};

export const useAudioVisualizer = (
  canvasRef: React.RefObject<HTMLCanvasElement>,
  audioStream: MediaStream | null
) => {
  const animationFrameId = useRef<number>();
  const particles = useRef<Particle[]>([]);

  useEffect(() => {
    if (!audioStream || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // FIX: The AudioContext constructor's TypeScript definition can require an options object.
    // Passing an empty object `{}` ensures compatibility and prevents a "Expected 1 arguments, but got 0" error.
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({});
    const source = audioContext.createMediaStreamSource(audioStream);
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = FFT_SIZE;
    const bufferLength = analyser.frequencyBinCount;
    const frequencyData = new Uint8Array(bufferLength);

    source.connect(analyser);

    let lastTime = 0;
    let smoothedBass = 0;
    let smoothedTreble = 0;
    let smoothedMid = 0;

    const renderFrame = (time: number) => {
        if (!ctx) return;

        analyser.getByteFrequencyData(frequencyData);
        
        const width = canvas.width;
        const height = canvas.height;
        const centerX = width / 2;
        const centerY = height / 2;
        
        // --- Calculate audio metrics ---
        const bass = frequencyData.slice(0, bufferLength / 16).reduce((a, b) => a + b, 0) / (bufferLength / 16) / 255;
        const mid = frequencyData.slice(bufferLength / 16, bufferLength / 4).reduce((a, b) => a + b, 0) / (bufferLength / 4 - bufferLength / 16) / 255;
        const treble = frequencyData.slice(bufferLength / 4, bufferLength).reduce((a, b) => a + b, 0) / (bufferLength - bufferLength/4) / 255;
        
        // Smoothing
        smoothedBass += (bass - smoothedBass) * 0.05;
        smoothedMid += (mid - smoothedMid) * 0.05;
        smoothedTreble += (treble - smoothedTreble) * 0.05;

        // --- Drawing ---
        ctx.fillStyle = `rgba(0, 0, 0, 0.15)`; // Fading effect
        ctx.fillRect(0, 0, width, height);

        // 1. Particles
        if (smoothedTreble > 0.4 && Math.random() > 0.7) {
            if(particles.current.length < PARTICLE_COUNT) {
                 for (let i = 0; i < 2; i++) {
                    const angle = Math.random() * Math.PI * 2;
                    const speed = 1 + Math.random() * 3 + smoothedTreble * 3;
                    particles.current.push({
                        x: centerX,
                        y: centerY,
                        vx: Math.cos(angle) * speed,
                        vy: Math.sin(angle) * speed,
                        radius: 1 + Math.random() * 2,
                        alpha: 1,
                        decay: 0.01 + Math.random() * 0.01,
                        color: hsvToRgb(0.5 + Math.random() * 0.2, 0.8, 1),
                    });
                }
            }
        }
        
        particles.current.forEach((p, i) => {
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;
            if (p.alpha <= 0) {
                particles.current.splice(i, 1);
            } else {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = p.color.replace('rgb', 'rgba').replace(')', `, ${p.alpha})`);
                ctx.fill();
            }
        });


        // 2. Central Orb
        const orbRadius = 50 + smoothedBass * 200;
        const orbGradient = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, orbRadius);
        const hue = 0.8 - (smoothedBass * 0.3); // Purple to Red
        orbGradient.addColorStop(0, `${hsvToRgb(hue, 0.7, 1)}`);
        orbGradient.addColorStop(1, `rgba(0,0,0,0)`);
        ctx.fillStyle = orbGradient;
        ctx.fillRect(0, 0, width, height);

        // 3. Frequency Ring
        const ringRadius = 150 + smoothedMid * 100;
        const barCount = 256;
        for (let i = 0; i < barCount; i++) {
            const percent = i / barCount;
            const angle = percent * Math.PI * 2 - Math.PI / 2;
            const dataIndex = Math.floor(percent * (bufferLength * 0.75)); // Use 3/4 of frequency data for more visual impact
            const barHeight = (frequencyData[dataIndex] / 255) * (150 + smoothedTreble * 200);

            const x1 = centerX + Math.cos(angle) * ringRadius;
            const y1 = centerY + Math.sin(angle) * ringRadius;
            const x2 = centerX + Math.cos(angle) * (ringRadius + barHeight);
            const y2 = centerY + Math.sin(angle) * (ringRadius + barHeight);

            const barHue = 0.5 + percent * 0.3; // Cyan to Purple
            ctx.strokeStyle = hsvToRgb(barHue, 0.8, 0.9);
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        }

        animationFrameId.current = requestAnimationFrame(renderFrame);
    };

    renderFrame(0);

    return () => {
      cancelAnimationFrame(animationFrameId.current!);
      audioContext.close();
      particles.current = [];
    };
  }, [audioStream, canvasRef]);
};
