(() => {
    const status = document.getElementById('hangman-status');
    const clueElement = document.getElementById('hangman-clue');
    const wordElement = document.getElementById('hangman-word');
    const keyboard = document.getElementById('hangman-keyboard');
    const resetButton = document.getElementById('hangman-reset');

    if (!status || !clueElement || !wordElement || !keyboard || !resetButton) {
        throw new Error('Hangman page is missing required game controls.');
    }

    const words = [
        { word: 'JAVASCRIPT', clue: 'A programming language used in web browsers.' },
        { word: 'GARDEN', clue: 'A place where plants are grown.' },
        { word: 'RAINBOW', clue: 'A colorful arc seen after rain.' },
        { word: 'KEYBOARD', clue: 'A device used to type on a computer.' },
        { word: 'MOUNTAIN', clue: 'A very high natural landform.' }
    ];
    const maxMisses = 7;
    const keys = [];
    let currentWord;
    let guessedLetters = new Set();
    let misses = 0;
    let gameOver = false;

    const renderWord = reveal => {
        const shownWord = [...currentWord.word].map(letter => (
            reveal || guessedLetters.has(letter) ? letter : '_'
        ));
        wordElement.textContent = shownWord.join(' ');
        wordElement.setAttribute('aria-label', `Word to guess: ${shownWord.join(' ')}`);
    };

    const finishGame = (message, gameResult) => {
        gameOver = true;
        keys.forEach(key => {
            key.disabled = true;
        });
        status.textContent = message;
        status.dataset.gameOver = 'true';
        status.dataset.gameResult = gameResult;
    };

    const startGame = () => {
        const available = words.filter(entry => entry !== currentWord);
        currentWord = available[Math.floor(Math.random() * available.length)];
        guessedLetters = new Set();
        misses = 0;
        gameOver = false;
        clueElement.textContent = `Clue: ${currentWord.clue}`;
        renderWord(false);
        status.textContent = `Guesses remaining: ${maxMisses}`;
        delete status.dataset.gameOver;
        delete status.dataset.gameResult;
        keys.forEach(key => {
            key.disabled = false;
            key.classList.remove('is-correct', 'is-wrong');
            key.setAttribute('aria-pressed', 'false');
        });
    };

    const guessLetter = (letter, key) => {
        if (gameOver || guessedLetters.has(letter)) return;

        guessedLetters.add(letter);
        key.disabled = true;
        key.setAttribute('aria-pressed', 'true');

        if (currentWord.word.includes(letter)) {
            key.classList.add('is-correct');
            renderWord(false);
            if ([...currentWord.word].every(character => guessedLetters.has(character))) {
                finishGame(`You guessed ${currentWord.word}! You win.`, 'success');
                return;
            }
            status.textContent = `Good guess. Guesses remaining: ${maxMisses - misses}`;
            return;
        }

        key.classList.add('is-wrong');
        misses++;
        if (misses >= maxMisses) {
            renderWord(true);
            finishGame(`No guesses left. The word was ${currentWord.word}.`, 'failure');
            return;
        }
        status.textContent = `Not in the word. Guesses remaining: ${maxMisses - misses}`;
    };

    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(letter => {
        const key = document.createElement('button');
        key.className = 'hangman-key';
        key.type = 'button';
        key.textContent = letter;
        key.setAttribute('aria-label', `Guess ${letter}`);
        key.setAttribute('aria-pressed', 'false');
        key.addEventListener('click', () => guessLetter(letter, key));
        keyboard.appendChild(key);
        keys.push(key);
    });

    resetButton.addEventListener('click', startGame);
    startGame();
})();
