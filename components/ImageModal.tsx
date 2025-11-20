import React from 'react';
import { GeneratedImage } from '../types';
import { X, Download, RefreshCcw } from 'lucide-react';

interface ImageModalProps {
  image: GeneratedImage | null;
  onClose: () => void;
  onRemix: (image: GeneratedImage) => void;
}

export const ImageModal: React.FC<ImageModalProps> = ({ image, onClose, onRemix }) => {
  if (!image) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = image.url;
    link.download = `vibewall-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors z-10"
      >
        <X className="w-6 h-6" />
      </button>

      <div className="relative w-full max-w-screen-xl h-full flex flex-col items-center justify-center gap-6">
        <div className="relative flex-1 w-full flex items-center justify-center overflow-hidden">
          <img 
            src={image.url} 
            alt={image.prompt} 
            className="max-w-full max-h-full object-contain rounded-md shadow-2xl"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full max-w-md mx-auto">
          <button
            onClick={handleDownload}
            className="flex-1 w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 px-6 rounded-xl transition-all active:scale-95"
          >
            <Download className="w-5 h-5" />
            Download
          </button>
          <button
            onClick={() => onRemix(image)}
            className="flex-1 w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 px-6 rounded-xl transition-all active:scale-95 shadow-[0_0_20px_-5px_rgba(79,70,229,0.5)]"
          >
            <RefreshCcw className="w-5 h-5" />
            Remix This Vibe
          </button>
        </div>
      </div>
    </div>
  );
};