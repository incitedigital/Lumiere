import React, { useState, useRef, useEffect } from 'react';
import { CameraView } from './components/CameraView';
import { ARResultView } from './components/ARResultView';
import { TourState } from './types';
import { identifyLandmark, getLandmarkHistory, generateSpeech } from './services/geminiService';
import { decodeAudioData } from './services/audioUtils';

// Helper to convert File to Base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        // Remove data URL prefix (e.g., "data:image/jpeg;base64,") for API usage if needed, 
        // but GenAI SDK often takes full data URI or just base64. 
        // We will strip the prefix for the API call to be safe with specific inlineData formatting.
        const base64Content = reader.result.split(',')[1];
        resolve(base64Content);
      } else {
        reject(new Error("Failed to convert file to string"));
      }
    };
    reader.onerror = error => reject(error);
  });
};

const initialState: TourState = {
  status: 'idle',
  imageUri: null,
  landmarkData: null,
  audioBuffer: null
};

const App: React.FC = () => {
  const [state, setState] = useState<TourState>(initialState);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Initialize AudioContext on mount
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
      sampleRate: 24000 // Match Gemini TTS
    });
    return () => {
      audioContextRef.current?.close();
    };
  }, []);

  const handleCapture = async (file: File) => {
    const imageUri = URL.createObjectURL(file);
    
    setState({
      ...initialState,
      status: 'analyzing',
      imageUri
    });

    try {
      // 1. Convert Image
      const base64Image = await fileToBase64(file);
      
      // 2. Identify Landmark (Vision)
      const landmarkName = await identifyLandmark(base64Image, file.type);
      
      if (landmarkName.toLowerCase().includes('unknown')) {
        setState(prev => ({ 
            ...prev, 
            status: 'error', 
            errorMsg: 'Could not identify a landmark. Please try again.' 
        }));
        return;
      }

      setState(prev => ({ ...prev, status: 'searching' }));

      // 3. Get Details (Search Grounding)
      const landmarkData = await getLandmarkHistory(landmarkName);
      
      setState(prev => ({ 
        ...prev, 
        landmarkData, 
        status: 'synthesizing' 
      }));

      // 4. Generate Audio (TTS)
      const audioBase64 = await generateSpeech(landmarkData.description);
      
      if (audioContextRef.current) {
        const audioBuffer = await decodeAudioData(
          audioBase64, 
          audioContextRef.current, 
          24000
        );
        
        setState(prev => ({
          ...prev,
          audioBuffer,
          status: 'ready'
        }));
      }

    } catch (error) {
      console.error("Tour generation failed", error);
      setState(prev => ({
        ...prev,
        status: 'error',
        errorMsg: "Something went wrong processing your tour."
      }));
    }
  };

  const handleReset = () => {
    setState(initialState);
  };

  if (state.status === 'idle') {
    return <CameraView onImageCapture={handleCapture} />;
  }

  if (state.status === 'error') {
     return (
        <div className="h-screen w-full bg-black flex flex-col items-center justify-center p-8 text-center text-white">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
            </div>
            <h2 className="text-xl font-bold mb-2">System Error</h2>
            <p className="text-gray-400 mb-6">{state.errorMsg || 'Unknown error occurred'}</p>
            <button 
                onClick={handleReset}
                className="px-6 py-2 bg-white text-black rounded-full font-medium hover:bg-gray-200 transition-colors"
            >
                Try Again
            </button>
        </div>
     );
  }

  return (
    <ARResultView 
      state={state} 
      onReset={handleReset} 
      audioContext={audioContextRef.current}
    />
  );
};

export default App;