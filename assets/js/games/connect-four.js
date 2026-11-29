(() => {
    const boardElement = document.getElementById('connect-board');
    const columnsElement = document.getElementById('connect-columns');
    const status = document.getElementById('connect-four-status');
    const resetButton = document.getElementById('connect-four-reset');

    if (!boardElement || !columnsElement || !status || !resetButton) {
        throw new Error('Connect Four page is missing required game controls.');
    }

    const rows = 6;
    const columns = 7;
    const board = [];
    const columnButtons = [];
    const cells = [];
    let game;

    for (let column = 0; column < columns; column++) {
        const button = document.createElement('button');
        button.className = 'connect-drop';
        button.type = 'button';
        button.textContent = '↓';
        button.setAttribute('aria-label', `Drop a disc in column ${column + 1}`);
        button.addEventListener('click', () => dropDisc(column));
        columnsElement.appendChild(button);
        columnButtons.push(button);
    }

    for (let row = 0; row < rows; row++) {
        board[row] = [];
        cells[row] = [];
        for (let column = 0; column < columns; column++) {
            const cell = document.createElement('div');
            cell.className = 'connect-cell';
            cell.setAttribute('role', 'gridcell');
            boardElement.appendChild(cell);
            cells[row][column] = cell;
        }
    }

    const render = () => {
        for (let row = 0; row < rows; row++) {
            for (let column = 0; column < columns; column++) {
                const player = board[row][column];
                const cell = cells[row][column];
                cell.classList.toggle('is-player-one', player === 1);
                cell.classList.toggle('is-player-two', player === 2);
                cell.setAttribute('aria-label', `Row ${row + 1}, column ${column + 1}, ${player ? `Player ${player}` : 'empty'}`);
            }
        }
        columnButtons.forEach((button, column) => {
            button.disabled = game.over || board[0][column] !== 0;
        });
    };

    const countDirection = (row, column, rowStep, columnStep, player) => {
        let count = 0;
        let nextRow = row + rowStep;
        let nextColumn = column + columnStep;
        while (nextRow >= 0 && nextRow < rows && nextColumn >= 0 && nextColumn < columns && board[nextRow][nextColumn] === player) {
            count++;
            nextRow += rowStep;
            nextColumn += columnStep;
        }
        return count;
    };

    const isWinner = (row, column, player) => {
        const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
        return directions.some(([rowStep, columnStep]) => (
            1
            + countDirection(row, column, rowStep, columnStep, player)
            + countDirection(row, column, -rowStep, -columnStep, player)
            >= 4
        ));
    };

    const resetGame = () => {
        for (let row = 0; row < rows; row++) {
            for (let column = 0; column < columns; column++) board[row][column] = 0;
        }
        game = { player: 1, over: false };
        status.textContent = "Player 1's turn.";
        delete status.dataset.gameOver;
        delete status.dataset.gameResult;
        render();
    };

    function dropDisc(column) {
        if (game.over) return;
        let row = rows - 1;
        while (row >= 0 && board[row][column] !== 0) row--;
        if (row < 0) return;

        board[row][column] = game.player;
        render();
        if (isWinner(row, column, game.player)) {
            game.over = true;
            status.textContent = `Player ${game.player} connects four and wins!`;
            status.dataset.gameOver = 'true';
            status.dataset.gameResult = 'success';
        } else if (board[0].every(Boolean)) {
            game.over = true;
            status.textContent = "It's a draw. Start a new game.";
            status.dataset.gameOver = 'true';
            status.dataset.gameResult = 'draw';
        } else {
            game.player = game.player === 1 ? 2 : 1;
            status.textContent = `Player ${game.player}'s turn.`;
            delete status.dataset.gameOver;
            delete status.dataset.gameResult;
        }
        render();
    }

    resetButton.addEventListener('click', resetGame);
    resetGame();
})();
