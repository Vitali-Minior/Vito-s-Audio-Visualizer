
import React, { useState, useCallback } from 'react';
import Visualizer from './components/Visualizer';
import Controls from './components/Controls';
import type { AudioSourceState } from './types';

const App: React.FC = () => {
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null);
  const [sourceState, setSourceState] = useState<AudioSourceState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [sourceName, setSourceName] = useState<string | null>(null);

  const startVisualization = useCallback(async () => {
    setError(null);
    setSourceState('requesting');
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { mediaSource: "screen" } as MediaTrackConstraints,
        audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
        },
      });

      const audioTracks = stream.getAudioTracks();
      if (audioTracks.length > 0) {
        setAudioStream(stream);
        setSourceState('playing');
        // A bit of a hack to get a user-friendly name
        const trackLabel = audioTracks[0].label;
        if (trackLabel.includes('System Audio')) {
          setSourceName('System Audio');
        } else if (trackLabel.includes('Tab Audio')) {
           setSourceName(trackLabel.split('(')[0]);
        } else {
           setSourceName('Selected Audio Source');
        }
      } else {
        stream.getTracks().forEach(track => track.stop());
        setError("No audio track found in the selected source. Please share a tab or screen that is playing sound.");
        setSourceState('idle');
      }
    } catch (err) {
      console.error("Error capturing audio:", err);
      setError("Permission denied or no audio source available. Please ensure you grant permission and select a source with audio.");
      setSourceState('idle');
    }
  }, []);

  const stopVisualization = useCallback(() => {
    if (audioStream) {
      audioStream.getTracks().forEach(track => track.stop());
    }
    setAudioStream(null);
    setSourceState('idle');
    setError(null);
    setSourceName(null);
  }, [audioStream]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black flex flex-col items-center justify-center font-sans">
        <div className="absolute top-0 left-0 w-full h-full">
            {audioStream && <Visualizer audioStream={audioStream} />}
        </div>
        
        <div className="relative z-10 flex flex-col items-center justify-center text-center p-8">
            <header className="mb-8">
                <h1 className="text-5xl md:text-6xl font-bold text-white tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-500 to-red-500">
                    Gemini Audio Visualizer
                </h1>
                <p className="text-gray-400 mt-2 text-lg">Experience your sound in a new dimension.</p>
            </header>
            
            <Controls 
                sourceState={sourceState}
                onStart={startVisualization}
                onStop={stopVisualization}
                error={error}
                sourceName={sourceName}
            />

            {sourceState === 'idle' && !error && (
                 <div className="mt-12 text-gray-500 max-w-md">
                     <h3 className="font-semibold text-gray-300 mb-2">How it works:</h3>
                     <p>
                         Click "Start Visualization", then choose a browser tab or your entire screen.
                         <strong className="text-gray-200 block mt-2">Important:</strong> In the popup that appears, make sure to check the "Share tab audio" or "Share system audio" box to grant access to the sound.
                     </p>
                      <p className="mt-3 text-sm">
                         Your audio is processed in real-time in your browser and is never recorded or stored.
                     </p>
                 </div>
            )}
        </div>
    </div>
  );
};

export default App;
