
import React, { useRef, useEffect } from 'react';
import { useAudioVisualizer } from '../hooks/useAudioVisualizer';

interface VisualizerProps {
  audioStream: MediaStream;
}

const Visualizer: React.FC<VisualizerProps> = ({ audioStream }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useAudioVisualizer(canvasRef, audioStream);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />;
};

export default Visualizer;
