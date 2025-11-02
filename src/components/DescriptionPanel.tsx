import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { OperationStep } from '../types/btree';
import { AlertCircle, CheckCircle2, Info, Split, Merge, GitMerge } from 'lucide-react';

interface DescriptionPanelProps {
  operations: OperationStep[];
  currentStep: number;
  isDark: boolean;
}

export const DescriptionPanel: React.FC<DescriptionPanelProps> = ({
  operations,
  currentStep,
  isDark,
}) => {
  const getIcon = (type: OperationStep['type']) => {
    switch (type) {
      case 'insert':
        return <CheckCircle2 size={20} className="text-green-500" />;
      case 'delete':
        return <AlertCircle size={20} className="text-red-500" />;
      case 'search':
        return <Info size={20} className="text-blue-500" />;
      case 'split':
        return <Split size={20} className="text-purple-500" />;
      case 'merge':
        return <Merge size={20} className="text-orange-500" />;
      case 'redistribute':
        return <GitMerge size={20} className="text-yellow-500" />;
      case 'promote':
        return <CheckCircle2 size={20} className="text-indigo-500" />;
      default:
        return <Info size={20} className="text-gray-500" />;
    }
  };

  const getTypeColor = (type: OperationStep['type']) => {
    const colors = {
      insert: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      delete: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
      search: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      split: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
      merge: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
      redistribute: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
      promote: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
    };
    return colors[type] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
  };

  if (operations.length === 0) {
    return (
      <div className={`p-6 rounded-xl shadow-lg ${isDark ? 'bg-gray-800' : 'bg-white'} h-full flex items-center justify-center`}>
        <div className="text-center">
          <Info size={48} className={`mx-auto mb-4 ${isDark ? 'text-gray-600' : 'text-gray-300'}`} />
          <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            No operations yet
          </p>
          <p className={`text-sm mt-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            Perform an operation to see step-by-step details here
          </p>
        </div>
      </div>
    );
  }

  const currentOperation = operations[currentStep] || operations[operations.length - 1];

  return (
    <div className={`p-6 rounded-xl shadow-lg ${isDark ? 'bg-gray-800' : 'bg-white'} h-full flex flex-col`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Operation Log
        </h2>
        <span className={`text-sm px-3 py-1 rounded-full ${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
          Step {currentStep + 1} / {operations.length}
        </span>
      </div>

      {/* Current Step */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className={`p-4 rounded-lg mb-4 ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}
        >
          <div className="flex items-start gap-3">
            <div className="mt-1">{getIcon(currentOperation.type)}</div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2 py-1 rounded text-xs font-semibold uppercase ${getTypeColor(currentOperation.type)}`}>
                  {currentOperation.type}
                </span>
              </div>
              <p className={`text-base ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                {currentOperation.description}
              </p>
              {currentOperation.highlightedKeys.length > 0 && (
                <div className="mt-2">
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Keys: {currentOperation.highlightedKeys.join(', ')}
                  </span>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Timeline */}
      <div className="flex-1 overflow-y-auto">
        <h3 className={`text-sm font-semibold mb-3 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Operation Timeline
        </h3>
        <div className="space-y-2">
          {operations.map((operation, index) => (
            <motion.div
              key={`${operation.timestamp}-${index}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`p-3 rounded-lg cursor-pointer transition-all ${
                index === currentStep
                  ? isDark
                    ? 'bg-blue-900/30 border-2 border-blue-500'
                    : 'bg-blue-50 border-2 border-blue-400'
                  : index < currentStep
                  ? isDark
                    ? 'bg-gray-700/50 opacity-60'
                    : 'bg-gray-100 opacity-60'
                  : isDark
                  ? 'bg-gray-700/30'
                  : 'bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-0.5 rounded ${isDark ? 'bg-gray-600 text-gray-300' : 'bg-white text-gray-600'}`}>
                  {index + 1}
                </span>
                <div className="scale-75">{getIcon(operation.type)}</div>
                <p className={`text-sm flex-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {operation.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Progress Bar */}
      <div className={`mt-4 pt-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className={`w-full h-2 rounded-full overflow-hidden ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
          <motion.div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
            initial={{ width: 0 }}
            animate={{ width: `${((currentStep + 1) / operations.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>
    </div>
  );
};
