import React, { useEffect, useState, useRef } from 'react';
import { TourState } from '../types';
import { playAudioBuffer } from '../services/audioUtils';

interface ARResultViewProps {
  state: TourState;
  onReset: () => void;
  audioContext: AudioContext | null;
}

export const ARResultView: React.FC<ARResultViewProps> = ({ state, onReset, audioContext }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Auto-play when ready if possible, or wait for user interaction
  useEffect(() => {
    if (state.status === 'ready') {
      // Often blocked by browsers without interaction, but we can try or setup UI
    }
  }, [state.status]);

  const togglePlayback = () => {
    if (!state.audioBuffer || !audioContext) return;

    if (isPlaying) {
      if (audioSourceRef.current) {
        audioSourceRef.current.stop();
        audioSourceRef.current = null;
      }
      setIsPlaying(false);
    } else {
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }
      audioSourceRef.current = playAudioBuffer(audioContext, state.audioBuffer, () => {
        setIsPlaying(false);
      });
      setIsPlaying(true);
    }
  };

  // Determine current display text based on status
  let statusText = "";
  if (state.status === 'analyzing') statusText = "Identifying Landmark...";
  else if (state.status === 'searching') statusText = "Fetching History...";
  else if (state.status === 'synthesizing') statusText = "Generating Tour Guide...";

  const isProcessing = ['analyzing', 'searching', 'synthesizing'].includes(state.status);

  return (
    <div className="relative h-screen w-full bg-black overflow-hidden">
      {/* The Image Background */}
      {state.imageUri && (
        <div 
          className="absolute inset-0 bg-center bg-cover bg-no-repeat opacity-60 transition-opacity duration-1000"
          style={{ backgroundImage: `url(${state.imageUri})` }}
        ></div>
      )}

      {/* Scanline Effect Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-0 bg-[length:100%_4px,6px_100%] pointer-events-none"></div>

      {/* Main Content Area */}
      <div className="absolute inset-0 z-10 flex flex-col justify-between p-6 pb-12">
        
        {/* Top Header / Status */}
        <div className="flex justify-between items-start">
          <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-full px-4 py-1 flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isProcessing ? 'bg-yellow-400 animate-pulse' : 'bg-green-500'}`}></div>
            <span className="text-xs font-mono uppercase text-white/80">
              {isProcessing ? 'System Processing' : 'AR Active'}
            </span>
          </div>
          
          <button 
            onClick={onReset}
            className="p-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-full text-white/70 hover:bg-white/10 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Loading Indicator */}
        {isProcessing && (
           <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center w-full px-8">
             <div className="inline-block relative">
               <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-4 mx-auto"></div>
               <div className="absolute inset-0 flex items-center justify-center">
                 <div className="w-2 h-2 bg-blue-400 rounded-full animate-ping"></div>
               </div>
             </div>
             <h2 className="text-xl font-light text-white animate-pulse">{statusText}</h2>
           </div>
        )}

        {/* Results Card */}
        {!isProcessing && state.landmarkData && (
          <div className="space-y-4 animate-slide-up">
            {/* Audio Player Control */}
            {state.audioBuffer && (
               <div className="flex justify-center mb-6">
                 <button 
                  onClick={togglePlayback}
                  className="relative group bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-full p-4 transition-all active:scale-95"
                 >
                   {isPlaying ? (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                   ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white pl-1" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                   )}
                   {/* Ripple effect */}
                   {!isPlaying && (
                     <span className="absolute -inset-1 rounded-full border border-white/30 animate-ping opacity-75"></span>
                   )}
                 </button>
               </div>
            )}

            {/* Info Card */}
            <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl">
              <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-purple-300 mb-2">
                {state.landmarkData.name}
              </h2>
              <div className="h-px w-full bg-gradient-to-r from-white/20 to-transparent mb-4"></div>
              
              <p className="text-gray-200 leading-relaxed text-sm mb-4">
                {state.landmarkData.description}
              </p>

              {/* Sources / Grounding */}
              {state.landmarkData.groundingChunks.length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Source</p>
                  <div className="flex flex-wrap gap-2">
                    {state.landmarkData.groundingChunks.map((chunk, i) => (
                      <a 
                        key={i} 
                        href={chunk.web?.uri} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-xs bg-white/5 hover:bg-white/10 border border-white/10 px-2 py-1 rounded text-blue-300 truncate max-w-[150px]"
                      >
                        {chunk.web?.title || 'Web Result'}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};