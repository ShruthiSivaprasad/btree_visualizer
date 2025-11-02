export interface BTreeNode {
  id: string;
  keys: number[];
  children: BTreeNode[];
  isLeaf: boolean;
  x?: number;
  y?: number;
  parent?: BTreeNode;
}

export interface OperationStep {
  type: 'insert' | 'delete' | 'search' | 'split' | 'merge' | 'redistribute' | 'promote';
  description: string;
  highlightedNodes: string[];
  highlightedKeys: number[];
  timestamp: number;
  treeSnapshot?: BTreeNode | null; // Snapshot of tree state at this step
  isFinalState?: boolean; // Indicates if this is the final state of an operation
}

export interface AnimationState {
  isAnimating: boolean;
  currentStep: number;
  steps: OperationStep[];
  speed: number;
}

export type Theme = 'light' | 'dark';

export interface TreeState {
  root: BTreeNode | null;
  order: number;
  operations: OperationStep[];
}
