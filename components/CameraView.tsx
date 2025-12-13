import React, { useRef } from 'react';

interface CameraViewProps {
  onImageCapture: (file: File) => void;
}

export const CameraView: React.FC<CameraViewProps> = ({ onImageCapture }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageCapture(e.target.files[0]);
    }
  };

  return (
    <div className="relative h-screen w-full bg-black flex flex-col items-center justify-center overflow-hidden">
      {/* Background decoration to simulate a lens blur or abstract tech */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black z-0"></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Viewfinder UI Elements */}
      <div className="relative z-10 w-full max-w-md p-6 flex flex-col items-center gap-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-light tracking-tighter text-white">LUMIERE</h1>
          <p className="text-white/60 text-sm tracking-widest uppercase">Augmented Tourism Guide</p>
        </div>

        {/* Viewfinder Frame */}
        <div 
          className="relative w-72 h-96 border-2 border-white/20 rounded-3xl flex items-center justify-center bg-white/5 backdrop-blur-sm shadow-2xl cursor-pointer group hover:border-blue-400/50 transition-all duration-300"
          onClick={() => fileInputRef.current?.click()}
        >
          {/* Corner markers */}
          <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-white/80"></div>
          <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-white/80"></div>
          <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-white/80"></div>
          <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-white/80"></div>

          <div className="flex flex-col items-center gap-4 group-hover:scale-105 transition-transform">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="text-sm font-medium text-white/90">Tap to Capture</span>
          </div>
        </div>

        <p className="text-xs text-center text-white/40 w-64">
          Point your camera at a landmark or upload a photo to identify it and hear its story.
        </p>

        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
};