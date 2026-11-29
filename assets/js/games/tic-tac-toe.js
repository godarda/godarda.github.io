(() => {
    const boardElement = document.querySelector('[data-tic-tac-toe-board]');
    const statusElement = document.getElementById('tic-tac-toe-status');
    const resetButton = document.getElementById('tic-tac-toe-reset');

    if (!boardElement || !statusElement || !resetButton) {
        throw new Error('Tic-Tac-Toe page is missing required game controls.');
    }

    const cells = Array.from(boardElement.querySelectorAll('[data-cell]'));
    if (cells.length !== 9) {
        throw new Error(`Tic-Tac-Toe board requires 9 cells; found ${cells.length}.`);
    }

    const winningLines = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];
    const board = Array(9).fill('');
    let currentPlayer = 'X';
    let gameOver = false;

    const setStatus = (message, isGameOver = false, gameResult = '') => {
        statusElement.textContent = message;
        if (isGameOver) statusElement.dataset.gameOver = 'true';
        else delete statusElement.dataset.gameOver;
        if (gameResult) statusElement.dataset.gameResult = gameResult;
        else delete statusElement.dataset.gameResult;
    };

    const updateCellLabel = (cell, index, mark) => {
        const row = Math.floor(index / 3) + 1;
        const column = (index % 3) + 1;
        cell.setAttribute('aria-label', `Row ${row}, column ${column}, ${mark || 'empty'}`);
    };

    const finishGame = (message, gameResult) => {
        gameOver = true;
        cells.forEach(cell => {
            cell.disabled = true;
        });
        setStatus(message, true, gameResult);
    };

    cells.forEach((cell, index) => {
        cell.addEventListener('click', () => {
            if (gameOver || board[index]) return;

            board[index] = currentPlayer;
            cell.textContent = currentPlayer;
            cell.classList.add(currentPlayer === 'X' ? 'is-x' : 'is-o');
            updateCellLabel(cell, index, currentPlayer);

            const winningLine = winningLines.find(line => line.every(position => board[position] === currentPlayer));
            if (winningLine) {
                winningLine.forEach(position => cells[position].classList.add('is-winning'));
                finishGame(`Player ${currentPlayer} wins!`, 'success');
                return;
            }

            if (board.every(Boolean)) {
                finishGame("It's a draw. Start a new game.", 'draw');
                return;
            }

            currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
            setStatus(`Player ${currentPlayer}'s turn`);
        });
    });

    resetButton.addEventListener('click', () => {
        board.fill('');
        currentPlayer = 'X';
        gameOver = false;
        setStatus("Player X's turn");

        cells.forEach((cell, index) => {
            cell.textContent = '';
            cell.disabled = false;
            cell.classList.remove('is-x', 'is-o', 'is-winning');
            updateCellLabel(cell, index, '');
        });
    });
})();
