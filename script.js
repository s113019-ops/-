const gameBoard = document.getElementById('game-board');
const resetButton = document.getElementById('reset-button');
const flagCounter = document.getElementById('flag-counter');

const ROWS = 10;
const COLS = 10;
const MINES = 15;

let board = [];
let mineLocations = [];
let flags = 0;
let gameOver = false;

// Initialize the game
function init() {
    board = [];
    mineLocations = [];
    flags = 0;
    gameOver = false;
    gameBoard.innerHTML = '';
    flagCounter.textContent = `Flags: ${flags}`;

    // Create board
    for (let r = 0; r < ROWS; r++) {
        let row = [];
        for (let c = 0; c < COLS; c++) {
            let cell = {
                isMine: false,
                isRevealed: false,
                isFlagged: false,
                adjacentMines: 0
            };
            row.push(cell);
        }
        board.push(row);
    }

    // Place mines
    let minesPlaced = 0;
    while (minesPlaced < MINES) {
        let r = Math.floor(Math.random() * ROWS);
        let c = Math.floor(Math.random() * COLS);
        if (!board[r][c].isMine) {
            board[r][c].isMine = true;
            mineLocations.push([r, c]);
            minesPlaced++;
        }
    }

    // Calculate adjacent mines
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (!board[r][c].isMine) {
                let count = 0;
                for (let i = -1; i <= 1; i++) {
                    for (let j = -1; j <= 1; j++) {
                        if (r + i >= 0 && r + i < ROWS && c + j >= 0 && c + j < COLS) {
                            if (board[r + i][c + j].isMine) {
                                count++;
                            }
                        }
                    }
                }
                board[r][c].adjacentMines = count;
            }
        }
    }

    render();
}

// Render the board
function render() {
    gameBoard.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            let cellDiv = document.createElement('div');
            cellDiv.classList.add('cell');
            cellDiv.dataset.row = r;
            cellDiv.dataset.col = c;

            if (board[r][c].isRevealed) {
                cellDiv.classList.add('revealed');
                if (board[r][c].isMine) {
                    cellDiv.classList.add('mine');
                    cellDiv.textContent = '💣';
                } else if (board[r][c].adjacentMines > 0) {
                    cellDiv.textContent = board[r][c].adjacentMines;
                }
            } else if (board[r][c].isFlagged) {
                cellDiv.classList.add('flagged');
            }

            cellDiv.addEventListener('click', handleCellClick);
            cellDiv.addEventListener('contextmenu', handleCellRightClick);
            gameBoard.appendChild(cellDiv);
        }
    }
}

// Handle cell click
function handleCellClick(event) {
    if (gameOver) return;

    let r = parseInt(event.target.dataset.row);
    let c = parseInt(event.target.dataset.col);

    if (board[r][c].isRevealed) {
        if (board[r][c].adjacentMines > 0) {
            let flagCount = 0;
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    if (r + i >= 0 && r + i < ROWS && c + j >= 0 && c + j < COLS) {
                        if (board[r + i][c + j].isFlagged) {
                            flagCount++;
                        }
                    }
                }
            }

            if (flagCount === board[r][c].adjacentMines) {
                for (let i = -1; i <= 1; i++) {
                    for (let j = -1; j <= 1; j++) {
                        if (r + i >= 0 && r + i < ROWS && c + j >= 0 && c + j < COLS) {
                            if (!board[r + i][c + j].isFlagged) {
                                revealCell(r + i, c + j);
                            }
                        }
                    }
                }
            }
        }
        render();
        return;
    }

    if (board[r][c].isFlagged) return;

    revealCell(r, c);

    if (board[r][c].isMine) {
        gameOver = true;
        revealAllMines();
        alert('Game Over!');
    }

    checkWinCondition();
    render();
}

// Handle right click
function handleCellRightClick(event) {
    event.preventDefault();
    if (gameOver) return;

    let r = parseInt(event.target.dataset.row);
    let c = parseInt(event.target.dataset.col);

    if (board[r][c].isRevealed) return;

    board[r][c].isFlagged = !board[r][c].isFlagged;

    if (board[r][c].isFlagged) {
        flags++;
    } else {
        flags--;
    }

    flagCounter.textContent = `Flags: ${flags}`;
    render();
}

// Reveal a cell
function revealCell(r, c) {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS || board[r][c].isRevealed) return;

    board[r][c].isRevealed = true;

    if (board[r][c].adjacentMines === 0 && !board[r][c].isMine) {
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                revealCell(r + i, c + j);
            }
        }
    }
}

// Reveal all mines
function revealAllMines() {
    for (let [r, c] of mineLocations) {
        board[r][c].isRevealed = true;
    }
}

// Check for win condition
function checkWinCondition() {
    let revealedCount = 0;
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (board[r][c].isRevealed) {
                revealedCount++;
            }
        }
    }

    if (revealedCount === ROWS * COLS - MINES) {
        gameOver = true;
        alert('You Win!');
    }
}

// Reset button event listener
resetButton.addEventListener('click', init);

// Initial setup
init();

// Create snowflakes
function createSnowflakes() {
    const numberOfSnowflakes = 50;
    for (let i = 0; i < numberOfSnowflakes; i++) {
        let snowflake = document.createElement('div');
        snowflake.classList.add('snowflake');

        let size = Math.random() * 5 + 2 + 'px';
        snowflake.style.width = size;
        snowflake.style.height = size;

        snowflake.style.left = Math.random() * 100 + 'vw';
        snowflake.style.animationDuration = Math.random() * 3 + 2 + 's';
        snowflake.style.animationDelay = Math.random() * 5 + 's';

        document.body.appendChild(snowflake);
    }
}

createSnowflakes();
