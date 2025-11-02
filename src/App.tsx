import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, Github } from 'lucide-react';
import { BTree } from './utils/btree';
import { TreeVisualizer } from './components/TreeVisualizer';
import { ControlPanel } from './components/ControlPanel';
import { DescriptionPanel } from './components/DescriptionPanel';
import { Theme } from './types/btree';

function App() {
  const [btree, setBTree] = useState<BTree>(new BTree(3));
  const [theme, setTheme] = useState<Theme>('dark');
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [speed, setSpeed] = useState(0.5);
  const [highlightedNodes, setHighlightedNodes] = useState<string[]>([]);
  const [highlightedKeys, setHighlightedKeys] = useState<number[]>([]);
  const [displayRoot, setDisplayRoot] = useState<typeof btree.root>(null);

  // Apply theme to document
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Animation loop
  useEffect(() => {
    if (!isAnimating || btree.operations.length === 0) return;

    let animationTimeout: NodeJS.Timeout;
    let step = currentStep;
    
    const animateStep = () => {
      if (step >= btree.operations.length - 1) {
        // If we've reached the last step
        const isFinalState = btree.operations[step]?.isFinalState;
        if (isFinalState) {
          // If this is the final state, ensure we show it before stopping
          setCurrentStep(step);
          setTimeout(() => {
            setIsAnimating(false);
            // Force one final update to the display root
            setDisplayRoot(btree.root);
          }, 1000 / speed);
        } else {
          // If not marked as final but we're at the end, just stop
          setIsAnimating(false);
          setDisplayRoot(btree.root);
        }
        return;
      }

      // Move to next step
      step++;
      setCurrentStep(step);
      
      // Schedule next step or final update
      const isFinalState = btree.operations[step]?.isFinalState;
      const delay = isFinalState ? 1500 / speed : 1000 / speed;
      
      animationTimeout = setTimeout(animateStep, delay);
    };

    // Start the animation
    animationTimeout = setTimeout(animateStep, 1000 / speed);

    return () => {
      clearTimeout(animationTimeout);
    };
  }, [isAnimating, btree.operations, btree.root, currentStep, speed]);

  // Update highlights and tree display based on current step
  useEffect(() => {
    if (btree.operations.length === 0) {
      setHighlightedNodes([]);
      setHighlightedKeys([]);
      setDisplayRoot(btree.root);
      return;
    }

    const operation = btree.operations[currentStep];
    if (operation) {
      setHighlightedNodes(operation.highlightedNodes);
      setHighlightedKeys(operation.highlightedKeys);
      // Use the snapshot from this step to show the tree state at that moment
      setDisplayRoot(operation.treeSnapshot || btree.root);
    }
  }, [currentStep, btree.operations, btree.root]);

  const handleOrderChange = useCallback((newOrder: number) => {
    const newTree = new BTree(newOrder);
    setBTree(newTree);
    setCurrentStep(0);
    setHighlightedNodes([]);
    setHighlightedKeys([]);
  }, []);

  const handleInsert = useCallback((key: number) => {
    const newTree = new BTree(btree.order);
    // Deep clone the root to avoid mutation issues
    newTree.root = btree.root ? JSON.parse(JSON.stringify(btree.root)) : null;
    newTree.insert(key);
    setBTree(newTree);
    setCurrentStep(0);
    setDisplayRoot(newTree.operations[0]?.treeSnapshot || newTree.root);
    setIsAnimating(true);
  }, [btree]);

  const handleDelete = useCallback((key: number) => {
    const newTree = new BTree(btree.order);
    // Deep clone the root to avoid mutation issues
    newTree.root = btree.root ? JSON.parse(JSON.stringify(btree.root)) : null;
    newTree.delete(key);
    
    // Ensure we have at least one operation (the final state)
    if (newTree.operations.length === 0) {
      // If no operations were generated, create a final state operation
      newTree.addOperation('delete', `Deletion complete`, [], [], true);
    } else {
      // Ensure the last operation is marked as final
      const lastOp = newTree.operations[newTree.operations.length - 1];
      if (lastOp) {
        lastOp.isFinalState = true;
      }
    }
    
    setBTree(newTree);
    setCurrentStep(0);
    setDisplayRoot(newTree.root); // Always show the final root
    setIsAnimating(true);
    
    // Force a final update in case the animation completes too quickly
    const timer = setTimeout(() => {
      setDisplayRoot(newTree.root);
      setIsAnimating(false);
    }, 3000); // Wait for max animation time
    
    return () => clearTimeout(timer);
  }, [btree]);

  const handleSearch = useCallback((key: number) => {
    const newTree = new BTree(btree.order);
    // Deep clone the root to avoid mutation issues
    newTree.root = btree.root ? JSON.parse(JSON.stringify(btree.root)) : null;
    newTree.search(key);
    setBTree(newTree);
    setCurrentStep(0);
    setDisplayRoot(newTree.operations[0]?.treeSnapshot || newTree.root);
    setIsAnimating(true);
  }, [btree]);

  const handleReset = useCallback(() => {
    const newTree = new BTree(btree.order);
    setBTree(newTree);
    setCurrentStep(0);
    setHighlightedNodes([]);
    setHighlightedKeys([]);
    setDisplayRoot(null);
    setIsAnimating(false);
  }, [btree.order]);

  const handleExport = useCallback(() => {
    const json = btree.toJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `btree-order-${btree.order}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [btree]);

  const handleImport = useCallback((json: string) => {
    try {
      const newTree = new BTree(btree.order);
      newTree.fromJSON(json);
      setBTree(newTree);
      setCurrentStep(0);
      setHighlightedNodes([]);
      setHighlightedKeys([]);
    } catch (error) {
      alert('Failed to import tree: Invalid JSON format');
    }
  }, [btree.order]);

  const toggleAnimation = useCallback(() => {
    setIsAnimating((prev) => !prev);
  }, []);

  const nextStep = useCallback(() => {
    setCurrentStep((prev) => Math.min(prev + 1, btree.operations.length - 1));
  }, [btree.operations.length]);

  const prevStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const isDark = theme === 'dark';

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${
      isDark ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
    }`}>
      {/* Header */}
      <header className={`${isDark ? 'bg-gray-800' : 'bg-white'} shadow`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              B-Tree Visualizer
            </h1>
            <div className="flex items-center">
              <p className={`text-sm mr-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                Interactive Data Structure Visualization
              </p>
              <button
                onClick={toggleTheme}
                className={`p-2 rounded-full ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                aria-label="Toggle theme"
              >
                {isDark ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden p-4">
        <div className="h-full grid grid-cols-[300px_1fr_320px] gap-4">
          {/* Left Column - Control Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="overflow-y-auto"
          >
            <ControlPanel
              order={btree.order}
              onOrderChange={handleOrderChange}
              onInsert={handleInsert}
              onDelete={handleDelete}
              onSearch={handleSearch}
              onReset={handleReset}
              onExport={handleExport}
              onImport={handleImport}
              isAnimating={isAnimating}
              onToggleAnimation={toggleAnimation}
              onNextStep={nextStep}
              onPrevStep={prevStep}
              speed={speed}
              onSpeedChange={setSpeed}
              isDark={isDark}
              currentStep={currentStep}
              totalSteps={btree.operations.length}
            />
          </motion.div>

          {/* Middle Column - Tree Visualization */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`rounded-lg shadow-lg overflow-hidden ${isDark ? 'bg-gray-800' : 'bg-white'}`}
          >
            <div className="h-full flex flex-col">
              <div className="px-4 py-3 border-b border-gray-700">
                <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Tree Structure (Order: {btree.order})
                </h2>
              </div>
              <div className="flex-1 p-4">
                <TreeVisualizer 
                  root={displayRoot} 
                  highlightedNodes={highlightedNodes}
                  highlightedKeys={highlightedKeys}
                  isDark={isDark}
                />
              </div>
            </div>
          </motion.div>

          {/* Right Column - Operation Log */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="overflow-y-auto"
          >
            <DescriptionPanel
              operations={btree.operations}
              currentStep={currentStep}
              isDark={isDark}
            />
          </motion.div>
        </div>
      </main>

      <footer className={`py-6 px-4 w-full ${isDark ? 'bg-gray-800' : 'bg-gray-100'} ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center text-xs mb-4 pb-2 border-b border-gray-600">
            Space Complexity: O(n)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
            <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-white shadow-sm'}`}>
              <h4 className="font-medium mb-2 text-sm">Search</h4>
              <p className="text-xs">O(log n) time complexity</p>
              <p className="text-xs mt-1">Searches are efficient due to the balanced nature of B-trees</p>
            </div>
            <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-white shadow-sm'}`}>
              <h4 className="font-medium mb-2 text-sm">Insertion</h4>
              <p className="text-xs">O(log n) time complexity</p>
              <p className="text-xs mt-1">Maintains balance by splitting nodes when full</p>
            </div>
            <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-white shadow-sm'}`}>
              <h4 className="font-medium mb-2 text-sm">Deletion</h4>
              <p className="text-xs">O(log n) time complexity</p>
              <p className="text-xs mt-1">Handles underflow by borrowing or merging nodes</p>
            </div>
          </div>
          <div className="text-center text-xs pt-2 text-gray-500">
            Made by Shruthi Sivaprasad | 2025
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
