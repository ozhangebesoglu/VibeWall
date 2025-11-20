import React, { useState, useCallback } from 'react';
import { Sparkles, Image as ImageIcon, Wand2 } from 'lucide-react';
import { ApiKeyGate } from './components/ApiKeyGate';
import { SettingsPanel } from './components/SettingsPanel';
import { ImageModal } from './components/ImageModal';
import { generateWallpapers } from './services/geminiService';
import { GeneratedImage, ImageResolution, AspectRatio } from './types';
import { v4 as uuidv4 } from 'uuid';

// Polyfill uuid if needed, or just use simple random
const generateId = () => Math.random().toString(36).substring(2, 15);

export default function App() {
  const [apiKeyReady, setApiKeyReady] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);
  
  // Settings
  const [resolution, setResolution] = useState<ImageResolution>(ImageResolution.R_1K);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.AR_9_16);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Remix state
  const [remixSource, setRemixSource] = useState<string | null>(null); // Base64 of source

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim() && !remixSource) return;

    setIsLoading(true);
    setGeneratedImages([]); // Clear previous or keep? Let's clear for specific batches.

    try {
      const results = await generateWallpapers({
        prompt: prompt,
        resolution: resolution,
        aspectRatio: aspectRatio,
        referenceImage: remixSource || undefined,
      });

      const newImages: GeneratedImage[] = results.map(url => ({
        id: generateId(),
        url,
        prompt,
        aspectRatio,
      }));

      setGeneratedImages(newImages);
      // Clear remix source after use to avoid sticking
      setRemixSource(null);
    } catch (error) {
      console.error("Generation failed", error);
      alert("Failed to generate images. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemix = (image: GeneratedImage) => {
    setRemixSource(image.url);
    setSelectedImage(null);
    // Keep the prompt, maybe user wants to tweak it
    // Focus input?
    const inputEl = document.getElementById('prompt-input');
    if (inputEl) inputEl.focus();
  };

  const clearRemix = () => {
    setRemixSource(null);
  };

  if (!apiKeyReady) {
    return <ApiKeyGate onKeySelected={() => setApiKeyReady(true)} />;
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Header */}
      <header className="p-4 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-tr from-indigo-500 to-purple-500 p-2 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
              VibeWall
            </h1>
          </div>
          <div className="text-xs text-zinc-500 border border-zinc-800 px-2 py-1 rounded-full">
            Gemini 3 Pro
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto p-4 pb-40">
        
        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
            {[...Array(4)].map((_, i) => (
              <div 
                key={i} 
                className="aspect-[9/16] bg-zinc-900 rounded-xl border border-zinc-800 flex items-center justify-center"
              >
                <Wand2 className="w-8 h-8 text-zinc-800 animate-bounce" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && generatedImages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="w-20 h-20 bg-zinc-900 rounded-3xl rotate-3 border border-zinc-800 flex items-center justify-center mb-4">
              <ImageIcon className="w-10 h-10 text-zinc-700" />
            </div>
            <h2 className="text-2xl font-semibold text-zinc-200">Design your dream wallpaper</h2>
            <p className="text-zinc-500 max-w-md">
              Describe a vibe like "neon noir city rain" or "pastel dreamscape clouds". 
              We'll generate 4 unique variations for you.
            </p>
          </div>
        )}

        {/* Image Grid */}
        {!isLoading && generatedImages.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {generatedImages.map((img) => (
              <button
                key={img.id}
                onClick={() => setSelectedImage(img)}
                className="group relative aspect-[9/16] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <img
                  src={img.url}
                  alt={img.prompt}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
                  <span className="text-xs font-medium text-white">View Fullscreen</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>

      {/* Sticky Bottom Controls */}
      <div className="fixed bottom-0 left-0 right-0 z-30 p-4 bg-gradient-to-t from-zinc-950 via-zinc-950 to-transparent pointer-events-none">
        <div className="max-w-2xl mx-auto pointer-events-auto">
          
          <SettingsPanel 
            resolution={resolution}
            setResolution={setResolution}
            aspectRatio={aspectRatio}
            setAspectRatio={setAspectRatio}
            isOpen={isSettingsOpen}
            toggleOpen={() => setIsSettingsOpen(!isSettingsOpen)}
          />

          {remixSource && (
            <div className="flex items-center justify-between bg-indigo-900/30 border border-indigo-500/30 rounded-t-xl px-4 py-2 mb-[-1px] backdrop-blur-md">
              <span className="text-xs font-semibold text-indigo-300 flex items-center gap-2">
                <Wand2 className="w-3 h-3" /> Remixing active image
              </span>
              <button onClick={clearRemix} className="text-xs text-zinc-400 hover:text-white p-1">
                Clear
              </button>
            </div>
          )}

          <form onSubmit={handleGenerate} className="relative flex items-center gap-2 bg-zinc-900/90 backdrop-blur-xl border border-zinc-700 p-2 rounded-2xl shadow-2xl">
            <input
              id="prompt-input"
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your vibe (e.g. 'cyberpunk lo-fi rain')..."
              className="flex-1 bg-transparent border-none text-white placeholder-zinc-500 focus:ring-0 px-4 py-3 text-base outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || (!prompt && !remixSource)}
              className="bg-white text-black hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed font-semibold rounded-xl px-6 py-3 transition-all active:scale-95"
            >
              {isLoading ? 'Creating...' : 'Create'}
            </button>
          </form>
        </div>
      </div>

      {/* Modal */}
      <ImageModal 
        image={selectedImage} 
        onClose={() => setSelectedImage(null)} 
        onRemix={handleRemix}
      />
    </div>
  );
}