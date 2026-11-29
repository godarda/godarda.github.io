(() => {
    const form = document.getElementById('scramble-form');
    const input = document.getElementById('word-input');
    const submitButton = document.getElementById('word-submit');
    const resetButton = document.getElementById('scramble-reset');
    const clueElement = document.getElementById('scramble-clue');
    const display = document.getElementById('scramble-display');
    const status = document.getElementById('scramble-status');

    if (!form || !input || !submitButton || !resetButton || !clueElement || !display || !status) {
        throw new Error('Word Scramble page is missing required game controls.');
    }

    const puzzles = [
        { word: 'PLANET', clue: 'A large object that orbits a star.' },
        { word: 'ROCKET', clue: 'A vehicle that can travel into space.' },
        { word: 'GARDEN', clue: 'A place where flowers and vegetables grow.' },
        { word: 'BRIDGE', clue: 'A structure built to cross over an obstacle.' },
        { word: 'STREAM', clue: 'A small, flowing body of water.' }
    ];
    let currentPuzzle;

    const scramble = word => {
        const letters = word.split('');
        for (let index = letters.length - 1; index > 0; index--) {
            const swapIndex = Math.floor(Math.random() * (index + 1));
            [letters[index], letters[swapIndex]] = [letters[swapIndex], letters[index]];
        }
        if (letters.join('') === word) {
            letters.push(letters.shift());
        }
        return letters.join(' ');
    };

    const newPuzzle = () => {
        const available = puzzles.filter(puzzle => puzzle !== currentPuzzle);
        currentPuzzle = available[Math.floor(Math.random() * available.length)];
        clueElement.textContent = `Clue: ${currentPuzzle.clue}`;
        display.textContent = scramble(currentPuzzle.word);
        form.reset();
        input.disabled = false;
        submitButton.disabled = false;
        status.textContent = 'Unscramble the letters to win.';
        delete status.dataset.gameOver;
        delete status.dataset.gameResult;
    };

    form.addEventListener('submit', event => {
        event.preventDefault();
        if (!input.checkValidity()) {
            input.reportValidity();
            return;
        }

        if (input.value.trim().toUpperCase() === currentPuzzle.word) {
            status.textContent = 'That is correct! Well done.';
            status.dataset.gameOver = 'true';
            status.dataset.gameResult = 'success';
            input.disabled = true;
            submitButton.disabled = true;
        } else {
            status.textContent = 'Not quite. Try rearranging the letters again.';
            input.select();
        }
    });

    resetButton.addEventListener('click', newPuzzle);
    newPuzzle();
})();
