# B-Tree Visualizer - Animation Flow

## 🎬 New Overflow-First Animation

The visualizer now shows the **complete insertion process** including the intermediate overflow state:

### Example: Inserting 50, 30, 70 (Order 3, Max 2 keys)

#### Step 1: Insert 50
- Empty tree → Create root with key 50
- Node shows: `[50]` (normal blue color)

#### Step 2: Insert 30  
- Insert into root
- Node shows: `[30, 50]` (normal blue color, node is full but valid)

#### Step 3: Insert 70 (THE MAGIC HAPPENS HERE!)

**Step 3a: Show Overflow State**
- Insert 70 into the full node
- Node shows: `[30, 50, 70]` (3 keys - TOO MANY!)
- **Node turns RED** with pulsing warning ring
- Description: "Node is FULL with 3 keys (max: 2)! Node will split..."
- **You see all three keys together momentarily!**

**Step 3b: Split Begins**
- Description: "Root has overflowed... Creating new root..."
- Red node shakes and pulses
- All three keys are highlighted

**Step 3c: Split Completes**
- Middle key (50) gets promoted (golden glow)
- Node splits into two children
- Left child: `[30]`
- Right child: `[70]`
- New root: `[50]`
- Description: "Split complete! New root created"

## 🎨 Visual Indicators

### Normal Node
- Blue/white background
- Thin border
- Keys displayed clearly

### Highlighted Node (Active Operation)
- Brighter blue background
- Thicker border
- Subtle shake animation
- Outer glow ring

### **OVERFLOW Node (Too Many Keys!)**
- **Dark red background** (in dark mode)
- **Light pink background** (in light mode)
- **Red pulsing ring** around node
- **Bold red border**
- All keys highlighted in yellow
- Description warns about overflow

### Promoted Key
- Golden/yellow background
- Pulsing glow effect
- Highlighted during promotion

## ⏱️ Timing

- Default speed: 0.5x (very slow)
- Each step duration: 2.5 seconds at 1x speed
- At 0.5x speed: 5 seconds per step
- Use Previous/Next buttons to manually control

## 🎯 Try It Yourself

1. **Reset** the tree
2. **Insert 50** - Watch it create the root
3. **Insert 30** - Watch it find its position
4. **Insert 70** - **WATCH THE OVERFLOW!**
   - First you'll see `[30, 50, 70]` in RED
   - Then watch it split into the proper structure

## 💡 Educational Value

This approach helps students understand:
- B-Trees don't prevent overflow during insertion
- Overflow triggers the split operation
- The median key is identified during the split
- How keys redistribute after splitting
- The difference between valid and invalid node states
