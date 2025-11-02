from flask import Flask, render_template, jsonify, request
import math

app = Flask(__name__)

# ---------------------------
# B-Tree Node
# ---------------------------
class BTreeNode:
    def __init__(self, leaf=True):
        self.leaf = leaf
        self.keys = []
        self.children = []
        self.id = id(self)  # unique id for frontend

# ---------------------------
# B-Tree using 'order' semantics matching frontend (m)
# ---------------------------
class BTree:
    def __init__(self, order=3):
        if order < 3:
            raise ValueError("order (m) must be >= 3")
        self.order = order                      # m
        self.max_keys = order - 1               # max keys per node (m-1)
        self.min_keys = math.ceil(order / 2) - 1  # min keys per node (ceil(m/2)-1)
        self.root = BTreeNode(True)

    # -------- INSERTION --------
    def insert(self, key: int):
        root = self.root
        # if root full -> create new root and split
        if len(root.keys) > self.max_keys - 0:  # root may be full if keys == max_keys
            # but we will rely on split after insertion; instead handle standard flow:
            pass
        self._insert_non_full(root, key)
        # if root overflowed after insertion, split into new root
        if len(self.root.keys) > self.max_keys:
            old = self.root
            new_root = BTreeNode(False)
            new_root.children.append(old)
            self._split_child(new_root, 0)
            self.root = new_root

    def _insert_non_full(self, node: BTreeNode, key: int):
        i = len(node.keys) - 1
        if node.leaf:
            # insert key into sorted position
            node.keys.append(0)
            while i >= 0 and key < node.keys[i]:
                node.keys[i + 1] = node.keys[i]
                i -= 1
            node.keys[i + 1] = key
        else:
            while i >= 0 and key < node.keys[i]:
                i -= 1
            i += 1
            child = node.children[i]
            if len(child.keys) > self.max_keys - 1:  # child full if keys == max_keys
                # but to be robust check > max_keys-1 (i.e., >= max_keys)
                self._split_child(node, i)
                # after split decide correct child to descend
                if key > node.keys[i]:
                    i += 1
            self._insert_non_full(node.children[i], key)

    def _split_child(self, parent: BTreeNode, index: int):
        """
        Split parent.children[index] into two using mid = floor(max_keys/2),
        promote the key at mid to parent.
        This mirrors the behavior in frontend btree.ts.
        """
        full = parent.children[index]
        mid = self.max_keys // 2  # floor
        # promoted key is key at mid index
        promoted = full.keys[mid]

        # left keys = full.keys[:mid]
        left_keys = full.keys[:mid]
        # right keys = full.keys[mid+1:]
        right_keys = full.keys[mid+1:]

        right_node = BTreeNode(full.leaf)
        right_node.keys = right_keys
        left_node = full
        left_node.keys = left_keys

        # If internal, split children accordingly: left keeps first (mid+1) children, right keeps rest
        if not full.leaf:
            # children split point is mid+1
            right_node.children = full.children[mid+1:]
            left_node.children = full.children[:mid+1]

        # insert promoted into parent
        parent.keys.insert(index, promoted)
        parent.children[index] = left_node
        parent.children.insert(index + 1, right_node)

    # -------- DELETION --------
    def delete(self, key: int):
        print(f"[DELETE] Starting deletion of key {key}")
        if not self.root:
            print("[DELETE] Tree is empty")
            return False
        self._delete_internal(self.root, key, depth=0)
        # if root has no keys and has a child, replace root
        if len(self.root.keys) == 0 and not self.root.leaf and len(self.root.children) > 0:
            print(f"[DELETE] Root is empty, replacing with child. Old root id: {self.root.id}")
            self.root = self.root.children[0]
            print(f"[DELETE] New root id: {self.root.id}, keys: {self.root.keys}")
        # if root empty and leaf, tree is empty (we keep empty root)
        print(f"[DELETE] Deletion complete. Root keys: {self.root.keys if self.root else 'None'}")
        return True

    def _delete_internal(self, node: BTreeNode, key: int, depth: int = 0):
        # Safety check to prevent infinite recursion
        if depth > 100:
            print(f"[_DELETE_INTERNAL] ERROR: Max recursion depth reached ({depth}), possible infinite loop")
            return
        print(f"[_DELETE_INTERNAL] Depth {depth}: Node id: {node.id}, keys: {node.keys}, is_leaf: {node.leaf}, searching for key: {key}")
        # find index i such that keys[i] >= key or i == len(keys)
        i = 0
        while i < len(node.keys) and key > node.keys[i]:
            i += 1

        # Case: key found in this node
        if i < len(node.keys) and node.keys[i] == key:
            print(f"[_DELETE_INTERNAL] Key {key} found at index {i}")
            if node.leaf:
                # simply remove
                print(f"[_DELETE_INTERNAL] Removing key {key} from leaf node")
                node.keys.pop(i)
                return
            else:
                # internal node: handle with predecessor/successor or merge
                print(f"[_DELETE_INTERNAL] Key {key} found in internal node, calling _delete_from_internal")
                self._delete_from_internal(node, i, depth)
                return
        # Case: key not found in this node
        else:
            # if leaf => key not present
            if node.leaf:
                print(f"[_DELETE_INTERNAL] Key {key} not found (leaf node)")
                return
            # The key to be removed is present in the subtree rooted with this node
            # The flag indicates whether the key is present in the subtree rooted with the last child
            is_last_child = (i == len(node.keys))
            original_keys_len = len(node.keys)
            print(f"[_DELETE_INTERNAL] Key not in node, checking child at index {i}, is_last_child: {is_last_child}, original_keys_len: {original_keys_len}")
            
            # ensure child i has at least min_keys + 1
            if i >= len(node.children):
                print(f"[_DELETE_INTERNAL] ERROR: Child index {i} out of bounds (children count: {len(node.children)})")
                return
                
            if len(node.children[i].keys) <= self.min_keys:
                print(f"[_DELETE_INTERNAL] Child {i} has {len(node.children[i].keys)} keys (<= min_keys={self.min_keys}), calling _fill")
                # fill may change structure; _fill ensures child has > min_keys
                original_children_count = len(node.children)
                self._fill(node, i)
                new_keys_len = len(node.keys)
                new_children_count = len(node.children)
                print(f"[_DELETE_INTERNAL] After _fill, node has {new_keys_len} keys (was {original_keys_len}), {new_children_count} children (was {original_children_count})")
                
                # Determine which child index to recurse into after fill
                # If we merged with left sibling (idx-1), then i might be out of bounds now
                # If we merged with right sibling (idx), then i is still valid
                # If children count decreased, we likely merged with left (last child case)
                if i >= new_children_count:
                    # Child at i no longer exists, must have merged with left sibling
                    actual_idx = i - 1
                    if actual_idx < 0:
                        actual_idx = 0
                    print(f"[_DELETE_INTERNAL] Child index {i} is now out of bounds (merged left), recursing on child {actual_idx}")
                    self._delete_internal(node.children[actual_idx], key, depth + 1)
                else:
                    # Child at i still exists, recurse into it
                    print(f"[_DELETE_INTERNAL] Re cursing on child {i}")
                    self._delete_internal(node.children[i], key, depth + 1)
            else:
                print(f"[_DELETE_INTERNAL] Child {i} has {len(node.children[i].keys)} keys (> min_keys), recursing directly")
                self._delete_internal(node.children[i], key, depth + 1)

    def _delete_from_internal(self, node: BTreeNode, idx: int, depth: int = 0):
        if idx >= len(node.keys):
            print(f"[_DELETE_FROM_INTERNAL] ERROR: Index {idx} out of bounds for keys (count: {len(node.keys)})")
            return
        if idx + 1 >= len(node.children):
            print(f"[_DELETE_FROM_INTERNAL] ERROR: Right child index {idx + 1} out of bounds (children count: {len(node.children)})")
            return
            
        key = node.keys[idx]
        print(f"[_DELETE_FROM_INTERNAL] Node id: {node.id}, deleting key at index {idx}: {key}")
        
        left = node.children[idx]
        right = node.children[idx + 1]
        
        print(f"[_DELETE_FROM_INTERNAL] Left child has {len(left.keys)} keys, right child has {len(right.keys)} keys")
        
        # If left has > min_keys, replace with predecessor
        if len(left.keys) > self.min_keys:
            pred = self._get_predecessor(left)
            if pred is None:
                print(f"[_DELETE_FROM_INTERNAL] ERROR: Could not get predecessor, falling back to merge")
                # Fall through to merge case
            else:
                print(f"[_DELETE_FROM_INTERNAL] Using predecessor {pred} from left child")
                node.keys[idx] = pred
                self._delete_internal(left, pred, depth + 1)
                return
        # Else if right has > min_keys, replace with successor
        if len(right.keys) > self.min_keys:
            succ = self._get_successor(right)
            if succ is None:
                print(f"[_DELETE_FROM_INTERNAL] ERROR: Could not get successor, falling back to merge")
                # Fall through to merge case
            else:
                print(f"[_DELETE_FROM_INTERNAL] Using successor {succ} from right child")
                node.keys[idx] = succ
                self._delete_internal(right, succ, depth + 1)
                return
        # If we reach here, either both children have <= min_keys, or predecessor/successor failed
        # merge left, key, right into left and delete from merged child
        print(f"[_DELETE_FROM_INTERNAL] Both children have <= min_keys (or predecessor/successor failed), merging")
        self._merge(node, idx)
        # Verify the merged child still exists
        if idx < len(node.children):
            print(f"[_DELETE_FROM_INTERNAL] After merge, deleting key {key} from merged child at index {idx}")
            # after merge, left is at position idx
            self._delete_internal(node.children[idx], key, depth + 1)
        else:
            print(f"[_DELETE_FROM_INTERNAL] ERROR: After merge, child index {idx} is out of bounds (children count: {len(node.children)})")
            # This shouldn't happen, but if it does, the merge likely created an invalid state

    def _get_predecessor(self, node: BTreeNode):
        cur = node
        depth = 0
        max_depth = 100  # Safety limit to prevent infinite loops
        while not cur.leaf and depth < max_depth:
            if len(cur.children) == 0:
                print(f"[_GET_PREDECESSOR] ERROR: Internal node has no children")
                return None
            cur = cur.children[-1]
            depth += 1
        if depth >= max_depth:
            print(f"[_GET_PREDECESSOR] ERROR: Max depth reached, possible infinite loop")
            return None
        if len(cur.keys) == 0:
            print(f"[_GET_PREDECESSOR] ERROR: Leaf node has no keys")
            return None
        return cur.keys[-1]

    def _get_successor(self, node: BTreeNode):
        cur = node
        depth = 0
        max_depth = 100  # Safety limit to prevent infinite loops
        while not cur.leaf and depth < max_depth:
            if len(cur.children) == 0:
                print(f"[_GET_SUCCESSOR] ERROR: Internal node has no children")
                return None
            cur = cur.children[0]
            depth += 1
        if depth >= max_depth:
            print(f"[_GET_SUCCESSOR] ERROR: Max depth reached, possible infinite loop")
            return None
        if len(cur.keys) == 0:
            print(f"[_GET_SUCCESSOR] ERROR: Leaf node has no keys")
            return None
        return cur.keys[0]

    def _fill(self, node: BTreeNode, idx: int):
        """
        Ensure node.children[idx] has > min_keys (i.e., at least min_keys+1) by:
        - borrowing from left/right sibling if possible
        - otherwise merging
        Note: This function modifies the node structure but doesn't return a new index.
        """
        print(f"[_FILL] Node id: {node.id}, filling child at index {idx}, child has {len(node.children[idx].keys)} keys")
        
        # If the previous child has more than minKeys keys, borrow a key from that child
        if idx != 0 and len(node.children[idx - 1].keys) > self.min_keys:
            print(f"[_FILL] Borrowing from left sibling (idx-1)")
            self._borrow_from_prev(node, idx)
            return
        
        # If the next child has more than minKeys keys, borrow a key from that child
        if idx != len(node.keys) and len(node.children[idx + 1].keys) > self.min_keys:
            print(f"[_FILL] Borrowing from right sibling (idx+1)")
            self._borrow_from_next(node, idx)
            return
        
        # If we can't borrow from siblings, merge with one of them
        # If this is not the last child, merge with next sibling
        if idx != len(node.keys):
            print(f"[_FILL] Merging with right sibling (idx and idx+1)")
            self._merge(node, idx)
        # Otherwise, merge with previous sibling (must be valid since idx > 0 for last child with keys)
        else:
            if idx > 0:
                print(f"[_FILL] Merging with left sibling (idx-1 and idx)")
                self._merge(node, idx - 1)
            else:
                # This should only happen at root level with empty root, which is handled in delete()
                print(f"[_FILL] WARNING: Cannot merge - idx={idx}, keys={len(node.keys)}. This may indicate root is empty.")
                # If root is empty and has one child, this will be handled in delete()
                pass

    def _borrow_from_prev(self, node: BTreeNode, idx: int):
        child = node.children[idx]
        sibling = node.children[idx - 1]
        
        print(f"[_BORROW_FROM_PREV] Borrowing from left sibling")
        print(f"  Parent keys before: {node.keys}")
        print(f"  Child keys before: {child.keys}")
        print(f"  Sibling keys before: {sibling.keys}")

        # Move a key from the parent down to the child
        child.keys.insert(0, node.keys[idx - 1])
        
        # Move a key from the sibling up to the parent
        node.keys[idx - 1] = sibling.keys.pop()

        # Move the last child of the sibling to the first position of the child
        if not child.leaf:
            child.children.insert(0, sibling.children.pop())
        
        print(f"  Parent keys after: {node.keys}")
        print(f"  Child keys after: {child.keys}")
        print(f"  Sibling keys after: {sibling.keys}")

    def _borrow_from_next(self, node: BTreeNode, idx: int):
        child = node.children[idx]
        sibling = node.children[idx + 1]
        
        print(f"[_BORROW_FROM_NEXT] Borrowing from right sibling")
        print(f"  Parent keys before: {node.keys}")
        print(f"  Child keys before: {child.keys}")
        print(f"  Sibling keys before: {sibling.keys}")

        # Move a key from the parent down to the child
        child.keys.append(node.keys[idx])
        
        # Move a key from the sibling up to the parent
        node.keys[idx] = sibling.keys.pop(0)

        # Move the first child of the sibling to the last position of the child
        if not child.leaf:
            child.children.append(sibling.children.pop(0))
        
        print(f"  Parent keys after: {node.keys}")
        print(f"  Child keys after: {child.keys}")
        print(f"  Sibling keys after: {sibling.keys}")

    def _merge(self, node: BTreeNode, idx: int):
        """
        Merge node.children[idx] and node.children[idx+1] with node.keys[idx] moved down.
        """
        child = node.children[idx]
        sibling = node.children[idx + 1]
        key = node.keys[idx]
        
        print(f"[_MERGE] Merging children at indices {idx} and {idx+1} with separator key {key}")
        print(f"  Parent keys before: {node.keys}, parent id: {node.id}")
        print(f"  Child keys before: {child.keys}, child id: {child.id}")
        print(f"  Sibling keys before: {sibling.keys}, sibling id: {sibling.id}")

        # Move the key from the current node to the child
        child.keys.append(key)
        
        # Copy keys and children from the sibling to the child
        child.keys.extend(sibling.keys)
        if not child.leaf:
            child.children.extend(sibling.children)

        # Remove the key and the sibling from the current node
        node.keys.pop(idx)
        node.children.pop(idx + 1)

        print(f"  Parent keys after: {node.keys}, parent children count: {len(node.children)}")
        print(f"  Merged child keys after: {child.keys}, merged child children count: {len(child.children)}")

        # If the root has no keys and has a child, make the child the new root
        # This check should be done in the delete() function after deletion, but we log it here
        if node == self.root and len(node.keys) == 0:
            print(f"[_MERGE] Root merged with child, will be replaced in delete() function")

# ---------------------------
# Flask routes
# ---------------------------
btree = BTree(order=3)  # default order 3

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/set_order', methods=['POST'])
def set_order():
    global btree
    data = request.get_json()
    order = int(data.get('order', 3))
    # Option: preserve existing keys by extracting them and rebuilding.
    # For simplicity (frontend resets when switching), we recreate empty tree.
    btree = BTree(order=order)
    return jsonify({'status': 'success', 'order': order})

@app.route('/insert', methods=['POST'])
def insert():
    data = request.get_json()
    key = int(data['key'])
    btree.insert(key)
    return jsonify({'status': 'success'})

@app.route('/delete', methods=['POST'])
def delete():
    data = request.get_json()
    key = int(data['key'])
    btree.delete(key)
    return jsonify({'status': 'success'})

@app.route('/tree')
def get_tree():
    def ser(node):
        if node is None:
            return None
        return {
            'id': node.id,
            'keys': node.keys,
            'is_leaf': node.leaf,
            'children': [ser(c) for c in node.children]
        }
    return jsonify(ser(btree.root))

if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5000)
