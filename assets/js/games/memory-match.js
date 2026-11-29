(() => {
    const board = document.querySelector('.memory-board');
    const status = document.getElementById('memory-status');
    const resetButton = document.getElementById('memory-reset');

    if (!board || !status || !resetButton) {
        throw new Error('Memory Match page is missing required game controls.');
    }

    const cards = Array.from(board.querySelectorAll('[data-memory-card]'));
    if (cards.length !== 16) {
        throw new Error(`Memory Match requires 16 cards; found ${cards.length}.`);
    }

    const symbols = [
        { value: '★', name: 'star' },
        { value: '●', name: 'circle' },
        { value: '▲', name: 'triangle' },
        { value: '◆', name: 'diamond' },
        { value: '♥', name: 'heart' },
        { value: '☀', name: 'sun' },
        { value: '♫', name: 'music note' },
        { value: '☕', name: 'coffee cup' }
    ];
    let flippedCards = [];
    let matchedPairs = 0;
    let moves = 0;
    let locked = false;
    let hideTimeout;

    const shuffled = values => {
        const result = [...values];
        for (let index = result.length - 1; index > 0; index--) {
            const swapIndex = Math.floor(Math.random() * (index + 1));
            [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
        }
        return result;
    };

    const updateStatus = (message, isGameOver = false, gameResult = '') => {
        status.textContent = `${message} Moves: ${moves}`;
        if (isGameOver) status.dataset.gameOver = 'true';
        else delete status.dataset.gameOver;
        if (gameResult) status.dataset.gameResult = gameResult;
        else delete status.dataset.gameResult;
    };

    const resetGame = () => {
        window.clearTimeout(hideTimeout);
        flippedCards = [];
        matchedPairs = 0;
        moves = 0;
        locked = false;

        const deck = shuffled(symbols.flatMap(symbol => [symbol, symbol]));
        cards.forEach((card, index) => {
            card.dataset.symbol = deck[index].value;
            card.dataset.name = deck[index].name;
            card.textContent = '?';
            card.disabled = false;
            card.classList.remove('is-flipped', 'is-matched');
            card.setAttribute('aria-label', `Card ${index + 1}, face down`);
        });
        updateStatus('Find the matching pairs.');
    };

    cards.forEach((card, index) => {
        card.addEventListener('click', () => {
            if (locked || card.disabled || flippedCards.includes(card)) return;

            card.textContent = card.dataset.symbol;
            card.classList.add('is-flipped');
            card.setAttribute('aria-label', `Card ${index + 1}, ${card.dataset.name}`);
            flippedCards.push(card);

            if (flippedCards.length < 2) {
                updateStatus('Choose one more card.');
                return;
            }

            moves++;
            const [first, second] = flippedCards;
            if (first.dataset.symbol === second.dataset.symbol) {
                first.disabled = true;
                second.disabled = true;
                first.classList.add('is-matched');
                second.classList.add('is-matched');
                matchedPairs++;
                flippedCards = [];

                if (matchedPairs === symbols.length) {
                    updateStatus(`You found all the pairs in ${moves} moves!`, true, 'success');
                } else {
                    updateStatus('Match found!');
                }
                return;
            }

            locked = true;
            updateStatus('Not a match. Try again.');
            hideTimeout = window.setTimeout(() => {
                flippedCards.forEach((flippedCard, flippedIndex) => {
                    flippedCard.textContent = '?';
                    flippedCard.classList.remove('is-flipped');
                    flippedCard.setAttribute('aria-label', `Card ${cards.indexOf(flippedCard) + 1}, face down`);
                });
                flippedCards = [];
                locked = false;
                updateStatus('Choose another pair.');
            }, 700);
        });
    });

    resetButton.addEventListener('click', resetGame);
    resetGame();
})();
