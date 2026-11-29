(() => {
    const form = document.getElementById('number-form');
    const input = document.getElementById('number-input');
    const submitButton = document.getElementById('number-submit');
    const resetButton = document.getElementById('number-reset');
    const status = document.getElementById('number-status');

    if (!form || !input || !submitButton || !resetButton || !status) {
        throw new Error('Number Guessing page is missing required game controls.');
    }

    let target;
    let attempts;

    const startGame = () => {
        target = Math.floor(Math.random() * 100) + 1;
        attempts = 0;
        form.reset();
        input.disabled = false;
        submitButton.disabled = false;
        status.textContent = 'Enter a number to begin.';
        delete status.dataset.gameOver;
        delete status.dataset.gameResult;
    };

    form.addEventListener('submit', event => {
        event.preventDefault();

        if (!input.checkValidity()) {
            input.reportValidity();
            return;
        }

        const guess = input.valueAsNumber;
        if (!Number.isInteger(guess) || guess < 1 || guess > 100) {
            status.textContent = 'Enter a whole number from 1 to 100.';
            input.focus();
            return;
        }

        attempts++;
        if (guess === target) {
            status.textContent = `Correct! You found the number in ${attempts} ${attempts === 1 ? 'guess' : 'guesses'}.`;
            status.dataset.gameOver = 'true';
            status.dataset.gameResult = 'success';
            input.disabled = true;
            submitButton.disabled = true;
        } else if (guess < target) {
            status.textContent = 'Too low. Try a higher number.';
        } else {
            status.textContent = 'Too high. Try a lower number.';
        }

        input.select();
    });

    resetButton.addEventListener('click', () => {
        startGame();
        input.focus();
    });

    startGame();
})();
