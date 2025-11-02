import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BTreeNode } from '../types/btree';
import { calculateTreeLayout } from '../utils/layout';
import { TreeNode } from './TreeNode';

interface TreeVisualizerProps {
  root: BTreeNode | null;
  highlightedNodes: string[];
  highlightedKeys: number[];
  isDark: boolean;
}

export const TreeVisualizer: React.FC<TreeVisualizerProps> = ({
  root,
  highlightedNodes,
  highlightedKeys,
  isDark,
}) => {
  const layoutNodes = useMemo(() => {
    return calculateTreeLayout(root, 1000);
  }, [root]);

  const bounds = useMemo(() => {
    if (layoutNodes.length === 0) return { minX: 0, maxX: 1000, minY: 0, maxY: 600 };
    
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    layoutNodes.forEach(node => {
      const halfWidth = (node.width || 80) / 2;
      minX = Math.min(minX, node.x - halfWidth);
      maxX = Math.max(maxX, node.x + halfWidth);
      minY = Math.min(minY, node.y);
      maxY = Math.max(maxY, node.y + (node.height || 50));
    });
    
    // Add padding
    const padding = 50;
    return {
      minX: minX - padding,
      maxX: maxX + padding,
      minY: minY - padding,
      maxY: maxY + padding,
    };
  }, [layoutNodes]);

  const edges = useMemo(() => {
    const edgeList: Array<{ x1: number; y1: number; x2: number; y2: number; isHighlighted: boolean }> = [];
    
    const buildEdges = (node: BTreeNode) => {
      const parentNode = layoutNodes.find(n => n.id === node.id);
      if (!parentNode) return;

      node.children.forEach(child => {
        const childNode = layoutNodes.find(n => n.id === child.id);
        if (childNode) {
          edgeList.push({
            x1: parentNode.x,
            y1: parentNode.y + parentNode.height,
            x2: childNode.x,
            y2: childNode.y,
            isHighlighted: highlightedNodes.includes(node.id) && highlightedNodes.includes(child.id),
          });
          buildEdges(child);
        }
      });
    };

    if (root) buildEdges(root);
    return edgeList;
  }, [layoutNodes, root, highlightedNodes]);

  if (!root) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            The tree is empty. Insert some keys to get started!
          </p>
        </div>
      </div>
    );
  }

  const viewBoxWidth = bounds.maxX - bounds.minX;
  const viewBoxHeight = bounds.maxY - bounds.minY;
  const svgHeight = Math.max(500, viewBoxHeight);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <svg
        viewBox={`${bounds.minX} ${bounds.minY} ${viewBoxWidth} ${viewBoxHeight}`}
        width="100%"
        height="100%"
        style={{ maxWidth: '100%', maxHeight: '100%' }}
        className="mx-auto"
        preserveAspectRatio="xMidYMid meet"
      >
          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="10"
              refX="9"
              refY="3"
              orient="auto"
            >
              <polygon
                points="0 0, 10 3, 0 6"
                fill={isDark ? '#64748b' : '#94a3b8'}
              />
            </marker>
          </defs>

          {/* Background Grid */}
          <defs>
            <pattern 
              id="grid" 
              width="100" 
              height="100" 
              patternUnits="userSpaceOnUse"
              patternTransform={`scale(1 1)`}
            >
              <path 
                d="M 100 0 L 0 0 0 100" 
                fill="none" 
                stroke={isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'} 
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Edges */}
          <g>
            <AnimatePresence>
              {edges.map((edge, index) => (
                <motion.line
                  key={`edge-${index}`}
                  x1={edge.x1}
                  y1={edge.y1}
                  x2={edge.x2}
                  y2={edge.y2}
                  stroke={edge.isHighlighted ? '#3B82F6' : isDark ? '#4B5563' : '#D1D5DB'}
                  strokeWidth={edge.isHighlighted ? 2.5 : 1.5}
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    pathLength: { duration: 0.5, ease: "easeInOut" },
                    opacity: { duration: 0.3 }
                  }}
                />
              ))}
            </AnimatePresence>
          </g>

          {/* Nodes */}
          <AnimatePresence>
            {layoutNodes.map((node) => (
              <motion.g 
                key={node.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1,
                  transition: { 
                    type: "spring",
                    stiffness: 300,
                    damping: 20
                  }
                }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.3 }}
              >
                <TreeNode
                  node={node}
                  isHighlighted={highlightedNodes.includes(node.id)}
                  highlightedKeys={highlightedKeys}
                  isDark={isDark}
                />
              </motion.g>
            ))}
          </AnimatePresence>
        </svg>
    </div>
  );
};
