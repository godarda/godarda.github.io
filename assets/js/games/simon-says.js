(() => {
    const status = document.getElementById('simon-status');
    const startButton = document.getElementById('simon-start');
    const resetButton = document.getElementById('simon-reset');
    const pads = Array.from(document.querySelectorAll('[data-simon-pad]'));

    if (!status || !startButton || !resetButton || pads.length !== 4) {
        throw new Error('Simon Says page is missing required game controls.');
    }

    let sequence = [];
    let inputIndex = 0;
    let acceptingInput = false;
    let started = false;
    const timers = new Set();

    const schedule = (callback, delay) => {
        const timer = window.setTimeout(() => {
            timers.delete(timer);
            callback();
        }, delay);
        timers.add(timer);
    };

    const clearTimers = () => {
        timers.forEach(timer => window.clearTimeout(timer));
        timers.clear();
        pads.forEach(pad => pad.classList.remove('is-lit'));
    };

    const playSequence = () => {
        acceptingInput = false;
        status.textContent = `Watch the sequence. Level ${sequence.length}.`;
        sequence.forEach((padIndex, index) => {
            const startAt = 350 + index * 650;
            schedule(() => pads[padIndex].classList.add('is-lit'), startAt);
            schedule(() => pads[padIndex].classList.remove('is-lit'), startAt + 350);
        });
        schedule(() => {
            if (!started) return;
            acceptingInput = true;
            inputIndex = 0;
            status.textContent = `Your turn. Repeat ${sequence.length} ${sequence.length === 1 ? 'step' : 'steps'}.`;
        }, 350 + sequence.length * 650);
    };

    const startGame = () => {
        clearTimers();
        sequence = [Math.floor(Math.random() * pads.length)];
        inputIndex = 0;
        started = true;
        delete status.dataset.gameOver;
        delete status.dataset.gameResult;
        playSequence();
    };

    const resetGame = () => {
        clearTimers();
        sequence = [];
        inputIndex = 0;
        acceptingInput = false;
        started = false;
        status.textContent = 'Press Start game to begin.';
        delete status.dataset.gameOver;
        delete status.dataset.gameResult;
    };

    pads.forEach(pad => {
        pad.addEventListener('click', () => {
            if (!acceptingInput || !started) return;
            const selected = Number(pad.dataset.simonPad);
            if (selected !== sequence[inputIndex]) {
                acceptingInput = false;
                started = false;
                status.textContent = `Wrong sequence. You reached level ${sequence.length}. Press Start game to try again.`;
                status.dataset.gameOver = 'true';
                status.dataset.gameResult = 'failure';
                return;
            }

            inputIndex++;
            if (inputIndex === sequence.length) {
                acceptingInput = false;
                status.textContent = `Correct! Level ${sequence.length} complete.`;
                schedule(() => {
                    if (!started) return;
                    sequence.push(Math.floor(Math.random() * pads.length));
                    playSequence();
                }, 700);
            }
        });
    });

    startButton.addEventListener('click', startGame);
    resetButton.addEventListener('click', resetGame);
    resetGame();
})();
