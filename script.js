// Game State
let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = true;
let playerScore = 0;
let aiScore = 0;
let drawScore = 0;
let difficulty = 'impossible';

// DOM Elements
const cells = document.querySelectorAll('.cell');
const statusDisplay = document.getElementById('status');
const resetBtn = document.getElementById('reset-btn');
const resetScoreBtn = document.getElementById('reset-score-btn');
const difficultySelect = document.getElementById('difficulty-select');
const playerScoreDisplay = document.getElementById('player-score');
const aiScoreDisplay = document.getElementById('ai-score');
const drawScoreDisplay = document.getElementById('draw-score');

// Winning combinations
const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// Initialize game
function init() {
    cells.forEach(cell => cell.addEventListener('click', handleCellClick));
    resetBtn.addEventListener('click', resetGame);
    resetScoreBtn.addEventListener('click', resetScore);
    difficultySelect.addEventListener('change', handleDifficultyChange);
    updateScoreDisplay();
}

// Handle cell click
function handleCellClick(event) {
    const clickedCell = event.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (board[clickedCellIndex] !== '' || !gameActive || currentPlayer === 'O') {
        return;
    }

    handlePlayerMove(clickedCellIndex);
}

// Handle player move
function handlePlayerMove(index) {
    board[index] = currentPlayer;
    cells[index].textContent = currentPlayer;
    cells[index].classList.add('taken', currentPlayer.toLowerCase());

    if (checkWin(currentPlayer)) {
        handleGameEnd(`You win!`);
        playerScore++;
        updateScoreDisplay();
        highlightWinningCells(currentPlayer);
        return;
    }

    if (checkDraw()) {
        handleGameEnd(`It's a draw!`);
        drawScore++;
        updateScoreDisplay();
        return;
    }

    currentPlayer = 'O';
    statusDisplay.textContent = `AI's turn...`;

    // Add a small delay before AI move for better UX
    setTimeout(() => {
        if (gameActive) {
            handleAIMove();
        }
    }, 500);
}

// Handle AI move
function handleAIMove() {
    let move;

    switch(difficulty) {
        case 'impossible':
            move = getBestMove();
            break;
        case 'hard':
            // 80% chance to use best move, 20% random
            move = Math.random() < 0.8 ? getBestMove() : getRandomMove();
            break;
        case 'medium':
            // 50% chance to use best move, 50% random
            move = Math.random() < 0.5 ? getBestMove() : getRandomMove();
            break;
        case 'easy':
            // Random moves only
            move = getRandomMove();
            break;
        default:
            move = getBestMove();
    }

    board[move] = 'O';
    cells[move].textContent = 'O';
    cells[move].classList.add('taken', 'o');

    if (checkWin('O')) {
        handleGameEnd(`AI wins!`);
        aiScore++;
        updateScoreDisplay();
        highlightWinningCells('O');
        return;
    }

    if (checkDraw()) {
        handleGameEnd(`It's a draw!`);
        drawScore++;
        updateScoreDisplay();
        return;
    }

    currentPlayer = 'X';
    statusDisplay.textContent = `Your turn (X)`;
}

// Get random move for easier difficulties
function getRandomMove() {
    const availableMoves = board.reduce((acc, cell, index) => {
        if (cell === '') acc.push(index);
        return acc;
    }, []);
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

// Minimax Algorithm
function minimax(newBoard, player) {
    const availableSpots = newBoard.reduce((acc, cell, index) => {
        if (cell === '') acc.push(index);
        return acc;
    }, []);

    // Terminal states
    if (checkWinForBoard(newBoard, 'X')) {
        return { score: -10 };
    } else if (checkWinForBoard(newBoard, 'O')) {
        return { score: 10 };
    } else if (availableSpots.length === 0) {
        return { score: 0 };
    }

    // Collect all moves and their scores
    const moves = [];

    for (let i = 0; i < availableSpots.length; i++) {
        const move = {};
        move.index = availableSpots[i];

        // Make the move
        newBoard[availableSpots[i]] = player;

        // Recursively call minimax for the opponent
        if (player === 'O') {
            const result = minimax(newBoard, 'X');
            move.score = result.score;
        } else {
            const result = minimax(newBoard, 'O');
            move.score = result.score;
        }

        // Undo the move
        newBoard[availableSpots[i]] = '';

        moves.push(move);
    }

    // Choose the best move
    let bestMove;
    if (player === 'O') {
        let bestScore = -Infinity;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score > bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score < bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    }

    return moves[bestMove];
}

// Get best move using minimax
function getBestMove() {
    const result = minimax([...board], 'O');
    return result.index;
}

// Check win for current board state
function checkWinForBoard(testBoard, player) {
    return winningConditions.some(condition => {
        return condition.every(index => testBoard[index] === player);
    });
}

// Check win
function checkWin(player) {
    return winningConditions.some(condition => {
        return condition.every(index => board[index] === player);
    });
}

// Check draw
function checkDraw() {
    return board.every(cell => cell !== '');
}

// Highlight winning cells
function highlightWinningCells(player) {
    winningConditions.forEach(condition => {
        if (condition.every(index => board[index] === player)) {
            condition.forEach(index => {
                cells[index].classList.add('winner');
            });
        }
    });
}

// Handle game end
function handleGameEnd(message) {
    statusDisplay.textContent = message;
    gameActive = false;
}

// Reset game
function resetGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    statusDisplay.textContent = `Your turn (X)`;

    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('taken', 'x', 'o', 'winner');
    });
}

// Reset score
function resetScore() {
    playerScore = 0;
    aiScore = 0;
    drawScore = 0;
    updateScoreDisplay();
    resetGame();
}

// Update score display
function updateScoreDisplay() {
    playerScoreDisplay.textContent = playerScore;
    aiScoreDisplay.textContent = aiScore;
    drawScoreDisplay.textContent = drawScore;
}

// Handle difficulty change
function handleDifficultyChange(event) {
    difficulty = event.target.value;
    resetGame();
}

// Initialize the game when page loads
init();
