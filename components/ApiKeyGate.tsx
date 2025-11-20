import React, { useEffect, useState } from 'react';
import { Key, ExternalLink } from 'lucide-react';

interface ApiKeyGateProps {
  onKeySelected: () => void;
}

export const ApiKeyGate: React.FC<ApiKeyGateProps> = ({ onKeySelected }) => {
  const [hasKey, setHasKey] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkKey();
  }, []);

  const checkKey = async () => {
    try {
      const selected = await window.aistudio.hasSelectedApiKey();
      setHasKey(selected);
      if (selected) {
        onKeySelected();
      }
    } catch (e) {
      console.error("Error checking API key", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectKey = async () => {
    try {
      await window.aistudio.openSelectKey();
      // Optimistically assume success as per instructions to avoid race condition
      setHasKey(true);
      onKeySelected();
    } catch (e) {
      console.error("Key selection failed", e);
      // If strictly failed, maybe reset, but instruction says assume success
      setHasKey(true);
      onKeySelected();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-zinc-950 text-white">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    );
  }

  if (hasKey) {
    return null; // Should have triggered onKeySelected and parent renders app
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-950 px-4 text-center">
      <div className="bg-zinc-900 p-8 rounded-2xl shadow-2xl max-w-md w-full border border-zinc-800">
        <div className="w-16 h-16 bg-indigo-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Key className="w-8 h-8 text-indigo-400" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-4">Welcome to VibeWall</h1>
        <p className="text-zinc-400 mb-8 text-lg">
          To generate high-quality 4K wallpapers, please select a paid API key from Google AI Studio.
        </p>
        
        <button
          onClick={handleSelectKey}
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold py-4 px-6 rounded-xl transition-all transform active:scale-95 flex items-center justify-center gap-2 mb-6"
        >
          <Key className="w-5 h-5" />
          Select API Key
        </button>

        <a 
          href="https://ai.google.dev/gemini-api/docs/billing" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-sm text-zinc-500 hover:text-zinc-300 flex items-center justify-center gap-1 transition-colors"
        >
          Billing Documentation <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};