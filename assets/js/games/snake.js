(() => {
    const board = document.getElementById('snake-board');
    const status = document.getElementById('snake-status');
    const startButton = document.getElementById('snake-start');
    const resetButton = document.getElementById('snake-reset');
    const directionButtons = Array.from(document.querySelectorAll('[data-direction]'));

    if (!board || !status || !startButton || !resetButton || directionButtons.length !== 4) {
        throw new Error('Snake page is missing required game controls.');
    }

    const size = 12;
    const cells = [];
    for (let index = 0; index < size * size; index++) {
        const cell = document.createElement('div');
        cell.className = 'snake-cell';
        board.appendChild(cell);
        cells.push(cell);
    }

    const vectors = {
        up: { x: 0, y: -1 },
        down: { x: 0, y: 1 },
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 }
    };
    const opposite = { up: 'down', down: 'up', left: 'right', right: 'left' };
    let snake;
    let food;
    let direction;
    let nextDirection;
    let score;
    let timer;
    let running;
    let gameOver;

    const startingMoveDelay = 300;
    const speedIncreasePerFood = 12;
    const fastestMoveDelay = 120;
    const getMoveDelay = () => Math.max(fastestMoveDelay, startingMoveDelay - score * speedIncreasePerFood);

    const placeFood = () => {
        const openCells = [];
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                if (!snake.some(segment => segment.x === x && segment.y === y)) {
                    openCells.push({ x, y });
                }
            }
        }
        return openCells.length ? openCells[Math.floor(Math.random() * openCells.length)] : null;
    };

    const render = () => {
        cells.forEach(cell => {
            cell.className = 'snake-cell';
        });
        snake.forEach((segment, index) => {
            cells[segment.y * size + segment.x].classList.add(index === 0 ? 'is-snake-head' : 'is-snake-body');
        });
        if (food) cells[food.y * size + food.x].classList.add('is-snake-food');
    };

    const setStatus = (message, gameResult = '') => {
        status.textContent = `${message} Score: ${score}.`;
        if (gameResult) {
            status.dataset.gameOver = 'true';
            status.dataset.gameResult = gameResult;
        } else {
            delete status.dataset.gameOver;
            delete status.dataset.gameResult;
        }
    };

    const resetGame = () => {
        window.clearTimeout(timer);
        running = false;
        gameOver = false;
        snake = [{ x: 5, y: 6 }, { x: 4, y: 6 }, { x: 3, y: 6 }];
        direction = 'right';
        nextDirection = 'right';
        score = 0;
        food = placeFood();
        startButton.disabled = false;
        startButton.textContent = 'Start game';
        setStatus('Press Start game, then swipe the board or use arrows, WASD, or the controls.');
        render();
    };

    const finishGame = (message, gameResult) => {
        running = false;
        gameOver = true;
        window.clearTimeout(timer);
        startButton.disabled = false;
        startButton.textContent = 'Play again';
        setStatus(message, gameResult);
    };

    const tick = () => {
        direction = nextDirection;
        const vector = vectors[direction];
        const head = { x: snake[0].x + vector.x, y: snake[0].y + vector.y };
        const eating = food && head.x === food.x && head.y === food.y;
        const bodyToCheck = eating ? snake : snake.slice(0, -1);
        const hitSelf = bodyToCheck.some(segment => segment.x === head.x && segment.y === head.y);

        if (head.x < 0 || head.x >= size || head.y < 0 || head.y >= size || hitSelf) {
            finishGame('Game over. Press Play again or Reset game.', 'failure');
            return;
        }

        snake.unshift(head);
        if (eating) {
            score++;
            food = placeFood();
            if (!food) {
                render();
                finishGame('You filled the board! You win.', 'success');
                return;
            }
        } else {
            snake.pop();
        }

        render();
        setStatus('Collect the food.');
    };

    const scheduleNextMove = () => {
        timer = window.setTimeout(() => {
            tick();
            if (running) scheduleNextMove();
        }, getMoveDelay());
    };

    const changeDirection = requested => {
        if (!running || opposite[nextDirection] === requested) return;
        nextDirection = requested;
    };

    const startGame = () => {
        if (gameOver) resetGame();
        if (running) return;
        running = true;
        startButton.disabled = true;
        setStatus('Game in progress.');
        scheduleNextMove();
    };

    directionButtons.forEach(button => {
        button.addEventListener('click', () => changeDirection(button.dataset.direction));
    });

    window.GoDardaGameTouch.bindSwipe(board, changeDirection);

    document.addEventListener('keydown', event => {
        if (!running || event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
        const keyDirections = {
            ArrowUp: 'up', w: 'up', W: 'up',
            ArrowDown: 'down', s: 'down', S: 'down',
            ArrowLeft: 'left', a: 'left', A: 'left',
            ArrowRight: 'right', d: 'right', D: 'right'
        };
        const requested = keyDirections[event.key];
        if (!requested) return;
        event.preventDefault();
        changeDirection(requested);
    });

    startButton.addEventListener('click', startGame);
    resetButton.addEventListener('click', resetGame);
    resetGame();
})();
