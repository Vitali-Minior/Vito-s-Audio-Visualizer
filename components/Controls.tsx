
import React from 'react';
import type { AudioSourceState } from '../types';

interface ControlsProps {
  sourceState: AudioSourceState;
  onStart: () => void;
  onStop: () => void;
  error: string | null;
  sourceName: string | null;
}

const PlayIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5v14l11-7z" />
  </svg>
);

const StopIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path d="M6 6h12v12H6z" />
  </svg>
);

const SpinnerIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);


const Controls: React.FC<ControlsProps> = ({ sourceState, onStart, onStop, error, sourceName }) => {
  return (
    <div className="w-full max-w-md p-4 bg-white/5 backdrop-blur-md rounded-lg border border-white/10 shadow-lg">
      <div className="flex items-center justify-center space-x-4">
        {sourceState !== 'playing' ? (
          <button
            onClick={onStart}
            disabled={sourceState === 'requesting'}
            className="w-32 h-12 flex items-center justify-center bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-lg shadow-md hover:scale-105 transform transition-transform duration-200 disabled:opacity-50 disabled:cursor-wait"
          >
            {sourceState === 'requesting' ? (
              <SpinnerIcon className="animate-spin h-5 w-5 text-white" />
            ) : (
              <>
                <PlayIcon className="h-5 w-5 mr-2"/> Start
              </>
            )}
          </button>
        ) : (
          <button
            onClick={onStop}
            className="w-32 h-12 flex items-center justify-center bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold rounded-lg shadow-md hover:scale-105 transform transition-transform duration-200"
          >
            <StopIcon className="h-5 w-5 mr-2" /> Stop
          </button>
        )}
      </div>

      <div className="mt-4 text-center min-h-[40px]">
        {error && <p className="text-red-400 text-sm">{error}</p>}
        {sourceState === 'requesting' && !error && (
            <p className="text-blue-300 text-sm animate-pulse">Waiting for permission... Please select a source.</p>
        )}
        {sourceState === 'playing' && sourceName && (
             <p className="text-green-400 text-sm">
                Visualizing audio from: <span className="font-bold">{sourceName}</span>
            </p>
        )}
      </div>
    </div>
  );
};

export default Controls;
