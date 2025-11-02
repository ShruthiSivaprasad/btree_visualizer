import React from 'react';
import { motion } from 'framer-motion';
import { LayoutNode } from '../utils/layout';

interface TreeNodeProps {
  node: LayoutNode;
  isHighlighted: boolean;
  highlightedKeys: number[];
  isDark: boolean;
}

export const TreeNode: React.FC<TreeNodeProps> = ({ 
  node, 
  isHighlighted, 
  highlightedKeys,
  isDark 
}) => {
  const keyWidth = 35;
  const padding = 10;
  const totalWidth = node.keys.length * keyWidth + padding * 2;
  
  // Check if node is overfull (for B-tree of order m, max keys = m-1)
  // Assuming order 3 -> max 2 keys, order 4 -> max 3 keys, etc.
  // We'll show any node with more keys as "overflow"
  const isOverflow = node.keys.length > 2; // This will be highlighted in red

  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.5, y: -50 }}
      animate={{ 
        opacity: 1, 
        scale: isHighlighted ? 1.15 : 1,
        y: 0,
        rotate: isHighlighted ? [0, -2, 2, -2, 0] : 0,
      }}
      exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.3 } }}
      transition={{ 
        type: "spring",
        stiffness: 200,
        damping: 20,
        opacity: { duration: 0.4 },
        rotate: {
          duration: 0.5,
          repeat: isHighlighted ? 2 : 0,
        }
      }}
      layout
      layoutId={node.id}
    >
      {/* Node shadow */}
      <rect
        x={node.x - totalWidth / 2 + 2}
        y={node.y + 2}
        width={totalWidth}
        height={node.height}
        rx={8}
        fill="rgba(0,0,0,0.1)"
      />
      
      {/* Glow effect for highlighted nodes */}
      {isHighlighted && (
        <motion.rect
          x={node.x - totalWidth / 2 - 4}
          y={node.y - 4}
          width={totalWidth + 8}
          height={node.height + 8}
          rx={12}
          fill="none"
          stroke={isOverflow ? (isDark ? '#f87171' : '#dc2626') : (isDark ? '#60a5fa' : '#3b82f6')}
          strokeWidth={2}
          initial={{ opacity: 0 }}
          animate={{ 
            opacity: [0.6, 0.2, 0.6],
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      )}
      
      {/* Overflow warning ring */}
      {isOverflow && (
        <motion.rect
          x={node.x - totalWidth / 2 - 6}
          y={node.y - 6}
          width={totalWidth + 12}
          height={node.height + 12}
          rx={14}
          fill="none"
          stroke={isDark ? '#ef4444' : '#dc2626'}
          strokeWidth={3}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ 
            opacity: [0.8, 0.4, 0.8],
            scale: [1, 1.05, 1]
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      )}
      
      {/* Node container */}
      <motion.rect
        x={node.x - totalWidth / 2}
        y={node.y}
        width={totalWidth}
        height={node.height}
        rx={8}
        fill={isOverflow
          ? (isDark ? '#7f1d1d' : '#fee2e2')
          : isHighlighted 
          ? (isDark ? '#3b82f6' : '#60a5fa')
          : (isDark ? '#1e293b' : '#ffffff')
        }
        stroke={isOverflow
          ? (isDark ? '#ef4444' : '#dc2626')
          : isHighlighted 
          ? (isDark ? '#60a5fa' : '#3b82f6')
          : (isDark ? '#475569' : '#cbd5e1')
        }
        strokeWidth={isOverflow ? 3 : (isHighlighted ? 3 : 2)}
        animate={{
          fill: isOverflow
            ? (isDark ? '#7f1d1d' : '#fee2e2')
            : isHighlighted 
            ? (isDark ? '#3b82f6' : '#60a5fa')
            : (isDark ? '#1e293b' : '#ffffff'),
        }}
        transition={{ duration: 0.3 }}
      />

      {/* Keys */}
      {node.keys.map((key, index) => {
        const keyX = node.x - totalWidth / 2 + padding + index * keyWidth + keyWidth / 2;
        const isKeyHighlighted = highlightedKeys.includes(key);
        
        return (
          <motion.g 
            key={`${node.id}-key-${key}`}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ 
              delay: index * 0.1,
              type: "spring",
              stiffness: 300,
              damping: 20
            }}
          >
            {/* Key background */}
            <motion.rect
              x={keyX - keyWidth / 2 + 2}
              y={node.y + 8}
              width={keyWidth - 4}
              height={node.height - 16}
              rx={4}
              fill={isKeyHighlighted 
                ? (isDark ? '#fbbf24' : '#fcd34d')
                : 'transparent'
              }
              animate={{
                fill: isKeyHighlighted 
                  ? (isDark ? '#fbbf24' : '#fcd34d')
                  : 'transparent',
                scale: isKeyHighlighted ? [1, 1.1, 1] : 1,
              }}
              transition={{ 
                duration: 0.6,
                scale: {
                  repeat: isKeyHighlighted ? Infinity : 0,
                  duration: 1,
                  ease: "easeInOut"
                }
              }}
            />
            
            {/* Glow effect for highlighted keys */}
            {isKeyHighlighted && (
              <motion.rect
                x={keyX - keyWidth / 2}
                y={node.y + 6}
                width={keyWidth}
                height={node.height - 12}
                rx={6}
                fill="none"
                stroke={isDark ? '#fbbf24' : '#f59e0b'}
                strokeWidth={2}
                initial={{ opacity: 0 }}
                animate={{ 
                  opacity: [0.8, 0.3, 0.8],
                  scale: [1, 1.15, 1]
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            )}
            
            {/* Key text */}
            <text
              x={keyX}
              y={node.y + node.height / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              className={`font-semibold text-sm ${
                isHighlighted || isKeyHighlighted
                  ? (isDark ? 'fill-white' : 'fill-gray-900')
                  : (isDark ? 'fill-gray-200' : 'fill-gray-700')
              }`}
              style={{ userSelect: 'none' }}
            >
              {key}
            </text>

            {/* Divider between keys */}
            {index < node.keys.length - 1 && (
              <line
                x1={keyX + keyWidth / 2}
                y1={node.y + 10}
                x2={keyX + keyWidth / 2}
                y2={node.y + node.height - 10}
                stroke={isDark ? '#475569' : '#e2e8f0'}
                strokeWidth={1}
              />
            )}
          </motion.g>
        );
      })}

      {/* Leaf indicator */}
      {node.isLeaf && (
        <circle
          cx={node.x + totalWidth / 2 - 10}
          cy={node.y + 10}
          r={3}
          fill={isDark ? '#10b981' : '#059669'}
        />
      )}
    </motion.g>
  );
};
