(() => {
    const status = document.getElementById('reaction-status');
    const target = document.getElementById('reaction-target');
    const startButton = document.getElementById('reaction-start');
    const resetButton = document.getElementById('reaction-reset');

    if (!status || !target || !startButton || !resetButton) {
        throw new Error('Reaction Time page is missing required game controls.');
    }

    let state = 'idle';
    let timer;
    let startedAt;

    const resetGame = () => {
        window.clearTimeout(timer);
        state = 'idle';
        target.disabled = true;
        target.classList.remove('is-ready');
        target.textContent = 'Wait for Start';
        startButton.disabled = false;
        startButton.textContent = 'Start test';
        status.textContent = 'Ready when you are.';
        delete status.dataset.gameOver;
        delete status.dataset.gameResult;
    };

    const startTest = () => {
        if (state === 'waiting') return;
        window.clearTimeout(timer);
        state = 'waiting';
        target.disabled = false;
        target.classList.remove('is-ready');
        target.textContent = 'Wait for green...';
        startButton.disabled = true;
        status.textContent = 'Wait for the green signal. Do not click early.';
        delete status.dataset.gameOver;
        delete status.dataset.gameResult;
        timer = window.setTimeout(() => {
            state = 'ready';
            startedAt = performance.now();
            target.classList.add('is-ready');
            target.textContent = 'Click now!';
            status.textContent = 'Click the green button!';
        }, 1200 + Math.random() * 2000);
    };

    target.addEventListener('click', () => {
        if (state === 'waiting') {
            window.clearTimeout(timer);
            state = 'early';
            target.disabled = true;
            target.textContent = 'Too soon';
            startButton.disabled = false;
            status.textContent = 'Too soon! Wait for green next time.';
            status.dataset.gameOver = 'true';
            status.dataset.gameResult = 'failure';
        } else if (state === 'ready') {
            const elapsed = Math.round(performance.now() - startedAt);
            state = 'complete';
            target.disabled = true;
            target.classList.remove('is-ready');
            target.textContent = `${elapsed} ms`;
            startButton.disabled = false;
            startButton.textContent = 'Try again';
            status.textContent = `Your reaction time was ${elapsed} milliseconds.`;
            status.dataset.gameOver = 'true';
            status.dataset.gameResult = 'success';
        }
    });

    startButton.addEventListener('click', startTest);
    resetButton.addEventListener('click', resetGame);
    resetGame();
})();
