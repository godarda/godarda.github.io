(() => {
    const boardElement = document.getElementById('tile-board');
    const scoreElement = document.getElementById('game-2048-score');
    const messageElement = document.getElementById('game-2048-message');
    const status = document.getElementById('game-2048-status');
    const resetButton = document.getElementById('game-2048-reset');
    const moveButtons = Array.from(document.querySelectorAll('[data-move]'));

    if (!boardElement || !scoreElement || !messageElement || !status || !resetButton || moveButtons.length !== 4) {
        throw new Error('2048 page is missing required game controls.');
    }

    const cells = Array.from(boardElement.querySelectorAll('[data-tile]'));
    if (cells.length !== 16) {
        throw new Error(`2048 requires 16 cells; found ${cells.length}.`);
    }

    let grid;
    let score;
    let gameOver;
    let won;

    const addRandomTile = () => {
        const empty = [];
        grid.forEach((row, rowIndex) => row.forEach((value, columnIndex) => {
            if (!value) empty.push({ rowIndex, columnIndex });
        }));
        if (!empty.length) return;

        const cell = empty[Math.floor(Math.random() * empty.length)];
        grid[cell.rowIndex][cell.columnIndex] = Math.random() < 0.9 ? 2 : 4;
    };

    const render = () => {
        cells.forEach((cell, index) => {
            const value = grid[Math.floor(index / 4)][index % 4];
            cell.textContent = value || '';
            cell.dataset.value = String(value);
            cell.setAttribute('aria-label', value ? `Tile ${value}` : 'Empty tile');
        });
        scoreElement.textContent = String(score);
        messageElement.textContent = gameOver
            ? ` - No moves left. Final score: ${score}.`
            : won ? ' - 2048 reached! Keep going or start a new game.' : '';
        if (gameOver) status.dataset.gameOver = 'true';
        else delete status.dataset.gameOver;
        if (won) status.dataset.gameResult = 'success';
        else if (gameOver) status.dataset.gameResult = 'failure';
        else delete status.dataset.gameResult;
    };

    const resetGame = () => {
        grid = Array.from({ length: 4 }, () => Array(4).fill(0));
        score = 0;
        gameOver = false;
        won = false;
        addRandomTile();
        addRandomTile();
        render();
    };

    const mergeLine = line => {
        const values = line.filter(Boolean);
        const merged = [];
        let points = 0;

        for (let index = 0; index < values.length; index++) {
            if (values[index] === values[index + 1]) {
                const value = values[index] * 2;
                merged.push(value);
                points += value;
                index++;
            } else {
                merged.push(values[index]);
            }
        }

        while (merged.length < 4) merged.push(0);
        return { values: merged, points };
    };

    const hasMoves = () => {
        if (grid.some(row => row.includes(0))) return true;
        for (let row = 0; row < 4; row++) {
            for (let column = 0; column < 4; column++) {
                if (
                    (row < 3 && grid[row][column] === grid[row + 1][column])
                    || (column < 3 && grid[row][column] === grid[row][column + 1])
                ) return true;
            }
        }
        return false;
    };

    const move = direction => {
        if (gameOver) return;
        const next = Array.from({ length: 4 }, () => Array(4).fill(0));
        let points = 0;

        if (direction === 'left' || direction === 'right') {
            for (let row = 0; row < 4; row++) {
                const line = direction === 'right' ? [...grid[row]].reverse() : [...grid[row]];
                const result = mergeLine(line);
                const values = direction === 'right' ? result.values.reverse() : result.values;
                next[row] = values;
                points += result.points;
            }
        } else {
            for (let column = 0; column < 4; column++) {
                let line = grid.map(row => row[column]);
                if (direction === 'down') line.reverse();
                const result = mergeLine(line);
                let values = result.values;
                if (direction === 'down') values = [...values].reverse();
                for (let row = 0; row < 4; row++) next[row][column] = values[row];
                points += result.points;
            }
        }

        if (next.every((row, rowIndex) => row.every((value, columnIndex) => value === grid[rowIndex][columnIndex]))) return;
        grid = next;
        score += points;
        addRandomTile();
        if (grid.some(row => row.some(value => value >= 2048))) won = true;
        if (!hasMoves()) gameOver = true;
        render();
    };

    const keyMoves = {
        ArrowUp: 'up', w: 'up', W: 'up',
        ArrowDown: 'down', s: 'down', S: 'down',
        ArrowLeft: 'left', a: 'left', A: 'left',
        ArrowRight: 'right', d: 'right', D: 'right'
    };

    document.addEventListener('keydown', event => {
        if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
        const direction = keyMoves[event.key];
        if (!direction) return;
        event.preventDefault();
        move(direction);
    });

    moveButtons.forEach(button => {
        button.addEventListener('click', () => move(button.dataset.move));
    });
    window.GoDardaGameTouch.bindSwipe(boardElement, move);
    resetButton.addEventListener('click', resetGame);
    resetGame();
})();
