# B-Tree Visualizer

An interactive B-Tree visualization tool built with Python, Flask, and D3.js.

## Features

- Insert nodes into the B-Tree with a specified degree
- Visual representation of the B-Tree structure
- Interactive node expansion/collapse
- Responsive design that works on different screen sizes

## Requirements

- Python 3.7+
- Flask
- D3.js (loaded via CDN)

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd b-tree-visualizer
   ```

2. Install the required Python packages:
   ```bash
   pip install -r requirements.txt
   ```

## Running the Application

1. Start the Flask development server:
   ```bash
   python app.py
   ```

2. Open your web browser and navigate to:
   ```
   http://127.0.0.1:5000/
   ```

## How to Use

1. Enter a number in the input field
2. Click "Insert" or press Enter to add the number to the B-Tree
3. The tree will automatically update to show the new structure
4. Click on any node to expand/collapse its children
5. Click "Clear" to reset the tree

## Project Structure

- `app.py`: Main Flask application with B-Tree implementation
- `templates/index.html`: Frontend interface
- `static/`: Directory for static files (CSS, JavaScript)
- `requirements.txt`: Python dependencies

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
