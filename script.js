const boardElement = document.getElementById('board');
const statusElement = document.getElementById('status');
const resetButton = document.getElementById('reset');
const menuToggle = document.getElementById('menuToggle');
const themeMenu = document.getElementById('themeMenu');

let board = new Map(); // key: "x,y", value: 'X' or 'O'
let currentPlayer = 'X';
let gameOver = false;
const size = 3;
let placed = []; // array of keys in order placed

// Theme management
let currentTheme = localStorage.getItem('theme') || 'default';
document.body.className = currentTheme + '-theme';

// Menu toggle functionality
menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('active');
    themeMenu.classList.toggle('show');
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
    if (!menuToggle.contains(e.target) && !themeMenu.contains(e.target)) {
        menuToggle.classList.remove('active');
        themeMenu.classList.remove('show');
    }
});

// Theme switching
document.querySelectorAll('.theme-option').forEach(option => {
    option.addEventListener('click', () => {
        const theme = option.dataset.theme;
        setTheme(theme);
        menuToggle.classList.remove('active');
        themeMenu.classList.remove('show');
    });
});

function setTheme(theme) {
    currentTheme = theme;
    document.body.className = theme + '-theme';
    localStorage.setItem('theme', theme);
}

function renderBoard() {
    boardElement.innerHTML = '';
    boardElement.style.gridTemplateColumns = `repeat(${size}, 50px)`;
    boardElement.style.gridTemplateRows = `repeat(${size}, 50px)`;

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.x = x;
            cell.dataset.y = y;
            const key = `${x},${y}`;
            if (board.has(key)) {
                cell.textContent = board.get(key);
                cell.classList.add(board.get(key).toLowerCase());
                
                // Add warning class if this is the oldest cell and we've placed 5+ items
                if (placed.length >= 5 && placed[0] === key) {
                    cell.classList.add('warning');
                }
            }
            cell.addEventListener('click', () => handleClick(x, y));
            boardElement.appendChild(cell);
        }
    }
}

function handleClick(x, y) {
    if (gameOver) return;
    const key = `${x},${y}`;
    if (board.has(key)) return; // already occupied

    board.set(key, currentPlayer);
    placed.push(key);
    renderBoard();

    const winningCells = checkWin(x, y);
    if (winningCells) {
        statusElement.textContent = `Player ${currentPlayer} wins!`;
        gameOver = true;
        
        // Create set of winning cell keys for quick lookup
        const winningKeys = new Set(winningCells.map(([wx, wy]) => `${wx},${wy}`));
        
        // Fade all non-winning cells
        const allCells = document.querySelectorAll('.cell');
        allCells.forEach(cell => {
            const cellX = parseInt(cell.dataset.x);
            const cellY = parseInt(cell.dataset.y);
            const cellKey = `${cellX},${cellY}`;
            if (!winningKeys.has(cellKey)) {
                cell.classList.add('fade-non-winning');
            }
        });
        
        return;
    }

    // Fade completely when we have 6 items, then repeat for each new pair
    if (placed.length > 5 && placed.length % 2 === 0) {
        const oldest = placed.shift();
        const [ox, oy] = oldest.split(',');
        const cell = document.querySelector(`[data-x="${ox}"][data-y="${oy}"]`);
        if (cell) {
            cell.classList.remove('warning');
            cell.classList.add('fade');
            setTimeout(() => {
                board.delete(oldest);
                cell.textContent = '';
                cell.classList.remove('x', 'o', 'fade');
                renderBoard(); // Re-render to apply warning to the new oldest block
            }, 1500);
        }
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    statusElement.textContent = `Player ${currentPlayer}'s turn`;
}

function checkWin(x, y) {
    const directions = [
        [0, 1], [1, 0], [1, 1], [1, -1] // right, down, down-right, down-left
    ];

    for (const [dx, dy] of directions) {
        let winningCells = [[x, y]]; // start with current cell
        let count = 1;
        
        // check positive direction
        let nx = x + dx, ny = y + dy;
        while (nx >= 0 && nx < size && ny >= 0 && ny < size && board.get(`${nx},${ny}`) === currentPlayer) {
            winningCells.push([nx, ny]);
            count++;
            nx += dx;
            ny += dy;
        }
        
        // check negative direction
        nx = x - dx, ny = y - dy;
        while (nx >= 0 && nx < size && ny >= 0 && ny < size && board.get(`${nx},${ny}`) === currentPlayer) {
            winningCells.push([nx, ny]);
            count++;
            nx -= dx;
            ny -= dy;
        }
        
        if (count >= 3) {
            return winningCells; // return the winning cells array
        }
    }
    return false;
}

function resetGame() {
    board.clear();
    placed = [];
    currentPlayer = 'X';
    gameOver = false;
    renderBoard();
    statusElement.textContent = `Player ${currentPlayer}'s turn`;
}

resetButton.addEventListener('click', resetGame);

// Initial render
renderBoard();