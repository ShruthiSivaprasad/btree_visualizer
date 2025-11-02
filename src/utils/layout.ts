import { BTreeNode } from '../types/btree';

export interface LayoutNode extends BTreeNode {
  x: number;
  y: number;
  width: number;
  height: number;
}

const NODE_WIDTH = 40;
const NODE_HEIGHT = 60;
const VERTICAL_SPACING = 80;

export function calculateTreeLayout(root: BTreeNode | null, containerWidth: number): LayoutNode[] {
  if (!root) return [];

  const nodes: LayoutNode[] = [];
  
  // Center position
  const centerX = containerWidth / 2;

  // Position nodes recursively
  function positionNodes(
    node: BTreeNode,
    level: number,
    x: number,
    allocatedWidth: number
  ): LayoutNode {
    const nodeWidth = Math.max(NODE_WIDTH, node.keys.length * 40 + 20);
    const y = 60 + level * VERTICAL_SPACING;

    const layoutNode: LayoutNode = {
      ...node,
      x,
      y,
      width: nodeWidth,
      height: NODE_HEIGHT,
    };

    nodes.push(layoutNode);

    if (!node.isLeaf && node.children.length > 0) {
      const numChildren = node.children.length;
      const childWidth = allocatedWidth / numChildren;
      const startX = x - allocatedWidth / 2 + childWidth / 2;
      
      node.children.forEach((child, index) => {
        const childX = startX + index * childWidth;
        positionNodes(child, level + 1, childX, childWidth * 0.9);
      });
    }

    return layoutNode;
  }

  positionNodes(root, 0, centerX, containerWidth * 0.8);

  return nodes;
}
