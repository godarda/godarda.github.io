(() => {
    const boardElement = document.getElementById('lights-board');
    const status = document.getElementById('lights-out-status');
    const resetButton = document.getElementById('lights-out-reset');

    if (!boardElement || !status || !resetButton) {
        throw new Error('Lights Out page is missing required game controls.');
    }

    const size = 5;
    const cells = [];
    let lights;
    let gameOver;

    for (let index = 0; index < size * size; index++) {
        const button = document.createElement('button');
        button.className = 'light-cell';
        button.type = 'button';
        button.setAttribute('aria-label', `Row ${Math.floor(index / size) + 1}, column ${(index % size) + 1}`);
        button.addEventListener('click', () => toggleCross(index));
        boardElement.appendChild(button);
        cells.push(button);
    }

    const render = () => {
        cells.forEach((cell, index) => {
            const row = Math.floor(index / size);
            const column = index % size;
            cell.classList.toggle('is-on', lights[index]);
            cell.disabled = gameOver;
            cell.setAttribute('aria-pressed', String(lights[index]));
            cell.setAttribute('aria-label', `Row ${row + 1}, column ${column + 1}, ${lights[index] ? 'on' : 'off'}`);
        });
    };

    const updateStatus = () => {
        const remaining = lights.filter(Boolean).length;
        if (remaining === 0) {
            gameOver = true;
            status.textContent = 'All lights are off. You solved it!';
            status.dataset.gameOver = 'true';
            status.dataset.gameResult = 'success';
        } else {
            status.textContent = `${remaining} ${remaining === 1 ? 'light' : 'lights'} on.`;
            delete status.dataset.gameOver;
            delete status.dataset.gameResult;
        }
    };

    const toggleAt = (row, column) => {
        if (row < 0 || row >= size || column < 0 || column >= size) return;
        const index = row * size + column;
        lights[index] = !lights[index];
    };

    const applyMove = index => {
        const row = Math.floor(index / size);
        const column = index % size;
        toggleAt(row, column);
        toggleAt(row - 1, column);
        toggleAt(row + 1, column);
        toggleAt(row, column - 1);
        toggleAt(row, column + 1);
    };

    function toggleCross(index) {
        if (gameOver) return;
        applyMove(index);
        updateStatus();
        render();
    }

    const resetGame = () => {
        lights = Array(size * size).fill(false);
        gameOver = false;
        for (let move = 0; move < 12; move++) {
            const index = Math.floor(Math.random() * lights.length);
            applyMove(index);
        }
        if (!lights.some(Boolean)) applyMove(12);
        updateStatus();
        render();
    };

    resetButton.addEventListener('click', resetGame);
    resetGame();
})();
