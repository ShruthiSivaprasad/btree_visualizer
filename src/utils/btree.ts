import { BTreeNode, OperationStep } from '../types/btree';

let nodeIdCounter = 0;

export class BTree {
  root: BTreeNode | null = null;
  order: number;
  minKeys: number;
  maxKeys: number;
  operations: OperationStep[] = [];
  currentDeleteKey: number | null = null; // Track the key being deleted for validation

  constructor(order: number) {
    this.order = order;
    this.minKeys = Math.ceil(order / 2) - 1;
    this.maxKeys = order - 1;
  }

  private createNode(isLeaf: boolean = true): BTreeNode {
    return {
      id: `node-${nodeIdCounter++}`,
      keys: [],
      children: [],
      isLeaf,
    };
  }

  private deepCloneNode(node: BTreeNode | null): BTreeNode | null {
    if (!node) return null;
    return JSON.parse(JSON.stringify(node));
  }

  private addOperation(
    type: OperationStep['type'],
    description: string,
    highlightedNodes: string[] = [],
    highlightedKeys: number[] = [],
    isFinalState: boolean = false
  ) {
    const operation: OperationStep = {
      type,
      description,
      highlightedNodes,
      highlightedKeys,
      timestamp: Date.now(),
      treeSnapshot: this.deepCloneNode(this.root), // Capture tree state at this moment
      isFinalState
    };
    
    this.operations.push(operation);
  }

  insert(key: number): BTreeNode | null {
    this.operations = [];
    this.addOperation('insert', `Starting insertion of key ${key}`, [], [key]);

    if (this.root === null) {
      this.root = this.createNode(true);
      this.root.keys.push(key);
      this.addOperation('insert', `Created root node with key ${key}`, [this.root.id], [key]);
      return this.root;
    }

    // Insert into the tree (may create overflow)
    this.insertNonFull(this.root, key);
    
    // Check if root needs splitting AFTER insertion
    if (this.root.keys.length > this.maxKeys) {
      this.addOperation('split', `Root has overflowed with ${this.root.keys.length} keys! Creating new root...`, [this.root.id], this.root.keys);
      const oldRoot = this.root;
      const newRoot = this.createNode(false);
      newRoot.children.push(oldRoot);
      this.splitChild(newRoot, 0);
      this.root = newRoot;
      this.addOperation('promote', `Split complete! New root created`, [newRoot.id], [newRoot.keys[0]]);
    }

    return this.root;
  }

  private insertNonFull(node: BTreeNode, key: number) {
    let i = node.keys.length - 1;

    if (node.isLeaf) {
      // First, show the key being added (overflow state)
      node.keys.push(0);
      while (i >= 0 && key < node.keys[i]) {
        node.keys[i + 1] = node.keys[i];
        i--;
      }
      node.keys[i + 1] = key;
      this.addOperation('insert', `Inserted key ${key} into node [${node.keys.join(', ')}]`, [node.id], [key]);
      
      // If node is now overfull, show that state
      if (node.keys.length > this.maxKeys) {
        this.addOperation('insert', `Node is FULL with ${node.keys.length} keys (max: ${this.maxKeys})! Node will split...`, [node.id], node.keys);
      }
    } else {
      while (i >= 0 && key < node.keys[i]) {
        i--;
      }
      i++;

      this.addOperation('search', `Traversing to child ${i}`, [node.id, node.children[i].id], [key]);

      // Recursively insert into child
      this.insertNonFull(node.children[i], key);
      
      // After insertion, check if child overflowed and needs splitting
      if (node.children[i].keys.length > this.maxKeys) {
        this.addOperation('split', `Child overflowed with [${node.children[i].keys.join(', ')}]! Splitting now...`, [node.children[i].id], node.children[i].keys);
        this.splitChild(node, i);
        this.addOperation('promote', `Split complete! Promoted key to parent`, [node.id], [node.keys[i]]);
      }
    }
  }

  private splitChild(parent: BTreeNode, index: number) {
    const fullChild = parent.children[index];
    const midIndex = Math.floor(this.maxKeys / 2);
    
    // Create right child and move keys/children
    const rightChild = this.createNode(fullChild.isLeaf);
    rightChild.keys = fullChild.keys.splice(midIndex + 1);
    const promotedKey = fullChild.keys.pop()!;

    if (!fullChild.isLeaf) {
      rightChild.children = fullChild.children.splice(midIndex + 1);
    }

    parent.keys.splice(index, 0, promotedKey);
    parent.children.splice(index + 1, 0, rightChild);

    this.addOperation(
      'promote',
      `Split complete: promoted key ${promotedKey} to parent`,
      [parent.id, fullChild.id, rightChild.id],
      [promotedKey]
    );
  }

  search(key: number): { found: boolean; node: BTreeNode | null; path: string[] } {
    this.operations = [];
    this.addOperation('search', `Starting search for key ${key}`, [], [key]);
    
    if (!this.root) {
      this.addOperation('search', `Tree is empty, key ${key} not found`, [], [key]);
      return { found: false, node: null, path: [] };
    }

    const result = this.searchNode(this.root, key, []);
    
    if (result.found) {
      this.addOperation('search', `Key ${key} found!`, result.path, [key]);
    } else {
      this.addOperation('search', `Key ${key} not found in tree`, result.path, [key]);
    }
    
    return result;
  }

  private searchNode(
    node: BTreeNode,
    key: number,
    path: string[]
  ): { found: boolean; node: BTreeNode | null; path: string[] } {
    path.push(node.id);
    this.addOperation('search', `Searching in node with keys: [${node.keys.join(', ')}]`, [node.id], [key]);

    let i = 0;
    while (i < node.keys.length && key > node.keys[i]) {
      i++;
    }

    if (i < node.keys.length && key === node.keys[i]) {
      return { found: true, node, path };
    }

    if (node.isLeaf) {
      return { found: false, node: null, path };
    }

    return this.searchNode(node.children[i], key, path);
  }

  delete(key: number): BTreeNode | null {
    this.operations = [];
    this.currentDeleteKey = key;
    this.addOperation('delete', `Starting deletion of key ${key}`, [], [key]);

    if (!this.root) {
      this.addOperation('delete', `Tree is empty, cannot delete key ${key}`, [], [key]);
      this.currentDeleteKey = null;
      return null;
    }

    // Start the deletion process
    this.deleteKey(this.root, key);

    // After deletion, check if root needs to be updated
    if (this.root.keys.length === 0) {
      if (!this.root.isLeaf) {
        // If root has no keys but has a child, make the child the new root
        const oldRootId = this.root.id;
        this.root = this.root.children[0];
        this.addOperation('delete', `Root is empty, replacing with child`, [oldRootId, this.root.id], []);
      } else {
        // Tree is now empty
        this.addOperation('delete', `Tree is now empty`, [this.root.id], []);
        this.root = null;
      }
    } else if (this.root.keys.length > this.maxKeys) {
      // If root has too many keys, split it
      const newRoot = this.createNode(false);
      const leftChild = this.root;
      const rightChild = this.createNode(leftChild.isLeaf);
      
      // Move the middle key up to the new root
      const mid = Math.floor(leftChild.keys.length / 2);
      const midKey = leftChild.keys[mid];
      
      // Split the keys and children
      rightChild.keys = leftChild.keys.splice(mid + 1);
      if (!leftChild.isLeaf) {
        rightChild.children = leftChild.children.splice(mid + 1);
      }
      
      // Remove the middle key that was moved up
      leftChild.keys.pop();
      
      // Set up the new root
      newRoot.keys = [midKey];
      newRoot.children = [leftChild, rightChild];
      this.root = newRoot;
      
      this.addOperation('split', `Split root with middle key ${midKey}`, [this.root.id, leftChild.id, rightChild.id], [midKey]);
    }
    
    // Clear the current delete key
    this.currentDeleteKey = null;
    
    // Add final state with the current tree state
    this.addOperation('delete', `Deletion complete`, [], [], true);
    
    // Ensure the final operation has the correct tree snapshot
    if (this.operations.length > 0) {
      const finalOp = this.operations[this.operations.length - 1];
      if (finalOp) {
        finalOp.treeSnapshot = this.deepCloneNode(this.root);
      }
    }
    
    return this.root;
  }

  private deleteKey(node: BTreeNode, key: number): boolean {
    let idx = 0;
    
    // Find the first key greater than or equal to the key to delete
    while (idx < node.keys.length && key > node.keys[idx]) {
      idx++;
    }

    // Case 1: Key is present in this node
    if (idx < node.keys.length && node.keys[idx] === key) {
      if (node.isLeaf) {
        // Case 1: Key is in a leaf node - simply remove it
        this.addOperation('delete', `Removing key ${key} from leaf node`, [node.id], [key]);
        node.keys.splice(idx, 1);
        return true;
      } else {
        // Case 2: Key is in an internal node
        this.deleteFromNonLeaf(node, idx);
        return true;
      }
    }

    // If this is a leaf node, the key doesn't exist in the tree
    if (node.isLeaf) {
      this.addOperation('delete', `Key ${key} not found in the tree`, [node.id], [key]);
      return false;
    }

    // Case 3: The key is in the subtree rooted at node.children[idx]
    // If the child has less than t keys, fill it first
    const child = node.children[idx];
    if (child.keys.length <= this.minKeys) {
      this.fill(node, idx);
      
      // After filling, the key may have been moved to a different child
      // So we need to find the correct child again
      let newIdx = 0;
      while (newIdx < node.keys.length && key > node.keys[newIdx]) {
        newIdx++;
      }
      
      // If the key is now in this node, delete it directly
      if (newIdx < node.keys.length && node.keys[newIdx] === key) {
        if (node.isLeaf) {
          this.addOperation('delete', `Removing key ${key} from leaf node after fill`, [node.id], [key]);
          node.keys.splice(newIdx, 1);
          return true;
        } else {
          this.deleteFromNonLeaf(node, newIdx);
          return true;
        }
      }
      
      // Otherwise, continue with the appropriate child
      if (newIdx > node.children.length - 1) {
        newIdx = node.children.length - 1;
      }
      return this.deleteKey(node.children[newIdx], key);
    }
    
    // Recursively delete from the appropriate child
    return this.deleteKey(child, key);
  }

  private deleteFromNonLeaf(node: BTreeNode, idx: number): void {
    const key = node.keys[idx];
    const leftChild = node.children[idx];
    const rightChild = node.children[idx + 1];

    // Case 2a: If the left child has at least t keys
    if (leftChild.keys.length > this.minKeys) {
      const predecessor = this.getPredecessor(node, idx);
      this.addOperation('delete', `Replacing ${key} with predecessor ${predecessor}`, [node.id], [predecessor]);
      node.keys[idx] = predecessor;
      this.deleteKey(leftChild, predecessor);
    }
    // Case 2b: If the right child has at least t keys
    else if (rightChild.keys.length > this.minKeys) {
      const successor = this.getSuccessor(node, idx);
      this.addOperation('delete', `Replacing ${key} with successor ${successor}`, [node.id], [successor]);
      node.keys[idx] = successor;
      this.deleteKey(rightChild, successor);
    }
    // Case 2c: If both children have minimum keys, merge them
    else {
      this.merge(node, idx);
      this.deleteKey(leftChild, key);
    }
  }

  private getPredecessor(node: BTreeNode, index: number): number {
    let current = node.children[index];
    while (!current.isLeaf) {
      current = current.children[current.children.length - 1];
    }
    return current.keys[current.keys.length - 1];
  }

  private getSuccessor(node: BTreeNode, index: number): number {
    let current = node.children[index + 1];
    while (!current.isLeaf) {
      current = current.children[0];
    }
    return current.keys[0];
  }

  private fill(node: BTreeNode, idx: number): void {
    // Try to borrow from the left sibling if it exists and has more than minKeys
    if (idx > 0 && node.children[idx - 1].keys.length > this.minKeys) {
      this.addOperation('redistribute', `Borrowing from left sibling`, [node.children[idx - 1].id, node.children[idx].id], []);
      this.borrowFromPrev(node, idx);
    }
    // Try to borrow from the right sibling if it exists and has more than minKeys
    else if (idx < node.children.length - 1 && node.children[idx + 1].keys.length > this.minKeys) {
      this.addOperation('redistribute', `Borrowing from right sibling`, [node.children[idx].id, node.children[idx + 1].id], []);
      this.borrowFromNext(node, idx);
    }
    // If we can't borrow, merge with a sibling
    else {
      // If this is not the last child, merge with the right sibling
      if (idx < node.children.length - 1) {
        this.addOperation('merge', `Merging with right sibling`, [node.children[idx].id, node.children[idx + 1].id], []);
        this.merge(node, idx);
      }
      // Otherwise, if not the first child, merge with the left sibling
      else if (idx > 0) {
        this.addOperation('merge', `Merging with left sibling`, [node.children[idx - 1].id, node.children[idx].id], []);
        this.merge(node, idx - 1);
      }
    }
  }

  private borrowFromPrev(node: BTreeNode, idx: number): void {
    const child = node.children[idx];
    const leftSibling = node.children[idx - 1];
    
    // Move the separator key from parent to child
    child.keys.unshift(node.keys[idx - 1]);
    
    // Move the largest key from left sibling to parent
    node.keys[idx - 1] = leftSibling.keys.pop()!;
    
    // Move the corresponding child if not a leaf
    if (!child.isLeaf) {
      child.children.unshift(leftSibling.children.pop()!);
    }
  }

  private borrowFromNext(node: BTreeNode, idx: number): void {
    const child = node.children[idx];
    const rightSibling = node.children[idx + 1];
    
    // Move the separator key from parent to child
    child.keys.push(node.keys[idx]);
    
    // Move the smallest key from right sibling to parent
    node.keys[idx] = rightSibling.keys.shift()!;
    
    // Move the corresponding child if not a leaf
    if (!child.isLeaf) {
      child.children.push(rightSibling.children.shift()!);
    }
  }

  private merge(node: BTreeNode, idx: number): void {
    const child = node.children[idx];
    const rightSibling = node.children[idx + 1];
    
    // Add the separator key to the child
    child.keys.push(node.keys[idx]);
    
    // Copy keys from the right sibling
    child.keys.push(...rightSibling.keys);
    
    // Copy children from the right sibling if not a leaf
    if (!child.isLeaf) {
      child.children.push(...rightSibling.children);
    }
    
    // Remove the separator key and the right sibling from the parent
    node.keys.splice(idx, 1);
    node.children.splice(idx + 1, 1);
    
    // If the root has no keys left, make the merged child the new root
    if (node === this.root && node.keys.length === 0) {
      this.root = child;
      this.addOperation('delete', `Root merged with child, new root created`, [this.root.id], []);
    }
  }

  reset() {
    this.root = null;
    this.operations = [];
    nodeIdCounter = 0;
    this.addOperation('insert', 'Tree has been reset', [], []);
  }

  toJSON(): string {
    return JSON.stringify({
      root: this.root,
      order: this.order,
    }, null, 2);
  }

  fromJSON(json: string): void {
    try {
      const data = JSON.parse(json);
      this.root = data.root;
      this.order = data.order;
      this.minKeys = Math.ceil(this.order / 2) - 1;
      this.maxKeys = this.order - 1;
      this.operations = [];
      this.addOperation('insert', 'Tree loaded from JSON', [], []);
    } catch (error) {
      console.error('Error parsing JSON:', error);
      throw new Error('Invalid JSON format');
    }
  }
}
