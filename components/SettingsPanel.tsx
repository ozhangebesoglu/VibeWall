import React from 'react';
import { ImageResolution, AspectRatio } from '../types';
import { Settings2, ChevronDown } from 'lucide-react';

interface SettingsPanelProps {
  resolution: ImageResolution;
  setResolution: (res: ImageResolution) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (ratio: AspectRatio) => void;
  isOpen: boolean;
  toggleOpen: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  resolution,
  setResolution,
  aspectRatio,
  setAspectRatio,
  isOpen,
  toggleOpen,
}) => {
  return (
    <div className="bg-zinc-900 border-t border-zinc-800 md:border md:rounded-xl md:mb-4 transition-all duration-300">
      <button 
        onClick={toggleOpen}
        className="w-full flex items-center justify-between p-4 text-zinc-300 hover:text-white hover:bg-zinc-800/50 rounded-t-xl md:rounded-xl transition-colors"
      >
        <div className="flex items-center gap-2 font-medium">
          <Settings2 className="w-4 h-4" />
          <span>Generation Settings</span>
        </div>
        <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="p-4 grid grid-cols-2 gap-6 animate-in slide-in-from-top-2 duration-200">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Resolution</label>
            <div className="grid grid-cols-1 gap-2">
              {Object.values(ImageResolution).map((res) => (
                <button
                  key={res}
                  onClick={() => setResolution(res)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium text-left transition-colors ${
                    resolution === res 
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' 
                      : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {res}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Aspect Ratio</label>
            <div className="grid grid-cols-2 gap-2 h-48 overflow-y-auto pr-2 custom-scrollbar">
              {Object.values(AspectRatio).map((ratio) => (
                <button
                  key={ratio}
                  onClick={() => setAspectRatio(ratio)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    aspectRatio === ratio 
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' 
                      : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};