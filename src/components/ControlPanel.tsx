import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Trash2,
  Search,
  RotateCcw,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Download,
  Upload,
  Settings,
} from 'lucide-react';

interface ControlPanelProps {
  order: number;
  onOrderChange: (order: number) => void;
  onInsert: (key: number) => void;
  onDelete: (key: number) => void;
  onSearch: (key: number) => void;
  onReset: () => void;
  onExport: () => void;
  onImport: (json: string) => void;
  isAnimating: boolean;
  onToggleAnimation: () => void;
  onNextStep: () => void;
  onPrevStep: () => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
  isDark: boolean;
  currentStep?: number;
  totalSteps?: number;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  order,
  onOrderChange,
  onInsert,
  onDelete,
  onSearch,
  onReset,
  onExport,
  onImport,
  isAnimating,
  onToggleAnimation,
  onNextStep,
  onPrevStep,
  speed,
  onSpeedChange,
  isDark,
  currentStep = 0,
  totalSteps = 0,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  const handleSubmit = (action: 'insert' | 'delete' | 'search') => {
    const value = parseInt(inputValue);
    if (isNaN(value)) {
      alert('Please enter a valid number');
      return;
    }

    switch (action) {
      case 'insert':
        onInsert(value);
        break;
      case 'delete':
        onDelete(value);
        break;
      case 'search':
        onSearch(value);
        break;
    }
    setInputValue('');
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const json = e.target?.result as string;
          onImport(json);
        } catch (error) {
          alert('Invalid JSON file');
        }
      };
      reader.readAsText(file);
    }
  };

  // Button base styles
  const baseButtonClass = 'flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allow w-full sm:w-auto';
  
  // Button variants
  const buttonClass = `${baseButtonClass} ${
    isDark 
      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40' 
      : 'bg-blue-500 hover:bg-blue-600 text-white shadow-md hover:shadow-lg'
  }`;

  const secondaryButtonClass = `${baseButtonClass} ${
    isDark 
      ? 'bg-gray-700 hover:bg-gray-600 text-gray-200 border border-gray-600' 
      : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-300'
  }`;

  const dangerButtonClass = `${baseButtonClass} ${
    isDark 
      ? 'bg-red-600 hover:bg-red-700 text-white' 
      : 'bg-red-500 hover:bg-red-600 text-white'
  }`;

  // Input styles
  const inputClass = `flex-1 min-w-0 block w-full px-3 py-1.5 text-sm rounded-lg border-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
    isDark 
      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
  }`;

  return (
    <div className={`p-4 rounded-lg shadow-lg ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
      {/* Tree Order */}
      <div className="mb-4">
        <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
          B-Tree Order (m)
        </label>
        <div className="flex gap-2">
          {[3, 4, 5, 6].map((o) => (
            <button
              key={o}
              onClick={() => onOrderChange(o)}
              className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-all ${
                order === o
                  ? isDark
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-500 text-white'
                  : isDark
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {o}
            </button>
          ))}
        </div>
        <p className={`text-xs mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          Higher order allows more keys per node
        </p>
      </div>

      {/* Input and Action Buttons */}
      <div className="mb-4">
        <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
          Key Value
        </label>
        <input
          type="number"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Enter a number"
          className={inputClass}
          onKeyPress={(e) => e.key === 'Enter' && inputValue && handleSubmit('insert')}
        />
        <div className="grid grid-cols-3 gap-2 mt-3">
          <button
            onClick={() => handleSubmit('insert')}
            className={buttonClass}
            disabled={!inputValue}
          >
            <Plus size={16} />
            <span>Insert</span>
          </button>
          <button
            onClick={() => handleSubmit('delete')}
            className={dangerButtonClass}
            disabled={!inputValue}
          >
            <Trash2 size={16} />
            <span>Delete</span>
          </button>
          <button
            onClick={() => handleSubmit('search')}
            className={`${baseButtonClass} bg-green-600 hover:bg-green-700 text-white`}
            disabled={!inputValue}
          >
            <Search size={16} />
            <span>Search</span>
          </button>
        </div>
      </div>

      {/* Animation Controls */}
      <div className="mb-4">
        <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
          Animation Controls
          {totalSteps > 0 && (
            <span className={`ml-2 text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Step {currentStep + 1} / {totalSteps}
            </span>
          )}
        </label>
        <div className="grid grid-cols-2 gap-2 mb-3">
          <button
            onClick={onToggleAnimation}
            className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isAnimating
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : isDark
                ? 'bg-gray-700 hover:bg-gray-600 text-white'
                : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
            }`}
          >
            {isAnimating ? <Pause size={16} /> : <Play size={16} />}
            <span>{isAnimating ? 'Pause' : 'Play'}</span>
          </button>
          <button
            onClick={onPrevStep}
            className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isDark
                ? 'bg-gray-700 hover:bg-gray-600 text-white'
                : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
            }`}
          >
            <SkipBack size={16} />
            <span>Previous</span>
          </button>
        </div>
        <button
          onClick={onNextStep}
          className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors mb-3 ${
            isDark
              ? 'bg-gray-700 hover:bg-gray-600 text-white'
              : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
          }`}
        >
          <SkipForward size={16} />
          <span>Next</span>
        </button>
        <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
          Speed: {speed}x
        </label>
        <div className="relative w-full h-2 rounded-full overflow-hidden">
          <div className={`absolute top-0 left-0 h-full w-full ${isDark ? 'bg-gray-600' : 'bg-gray-200'}`}></div>
          <div 
            className="absolute top-0 left-0 h-full bg-blue-400"
            style={{ width: `${((speed - 0.5) / 2.5) * 100}%` }}
          ></div>
          <input
            type="range"
            min="0.5"
            max="3"
            step="0.5"
            value={speed}
            onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
            className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      </div>

      {/* Secondary Actions */}
      <div className="mb-4">
        <div className="grid grid-cols-2 gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onReset}
              className={dangerButtonClass}
            >
              <RotateCcw size={18} />
              Reset
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowSettings(!showSettings)}
              className={secondaryButtonClass}
            >
              <Settings size={18} />
              More
            </motion.button>
        </div>

        {/* Extended Settings */}
        {showSettings && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={`p-4 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}
            >
              <h3 className={`text-sm font-semibold mb-3 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
                Import / Export
              </h3>
              <div className="space-y-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onExport}
                  className={`w-full ${secondaryButtonClass}`}
                >
                  <Download size={18} />
                  Export Tree (JSON)
                </motion.button>
                <label className={`w-full ${secondaryButtonClass} cursor-pointer`}>
                  <Upload size={18} />
                  Import Tree (JSON)
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileImport}
                    className="hidden"
                  />
                </label>
              </div>
            </motion.div>
        )}

        {/* Quick Insert Suggestions */}
        <div className={`mt-4 pt-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
            <p className={`text-xs font-medium mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Quick Insert:
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((num) => (
                <button
                  key={num}
                  onClick={() => onInsert(num)}
                  className={`px-3 py-1 rounded text-xs font-medium ${
                    isDark
                      ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  } transition-colors`}
                >
                  {num}
                </button>
              ))}
            </div>
        </div>
      </div>
    </div>
  );
};
