(() => {
    const statusElement = document.getElementById('rps-status');
    const choiceButtons = Array.from(document.querySelectorAll('[data-choice]'));
    const resetButton = document.getElementById('rps-reset');

    if (!statusElement || !resetButton || choiceButtons.length !== 3) {
        throw new Error('Rock Paper Scissors page is missing required game controls.');
    }

    const choices = ['rock', 'paper', 'scissors'];
    const names = {
        rock: 'Rock',
        paper: 'Paper',
        scissors: 'Scissors'
    };

    choiceButtons.forEach(button => {
        button.addEventListener('click', () => {
            const playerChoice = button.dataset.choice;
            if (!choices.includes(playerChoice)) {
                throw new Error(`Unknown Rock Paper Scissors move: ${playerChoice}`);
            }

            const computerChoice = choices[Math.floor(Math.random() * choices.length)];
            let result;
            let gameResult;

            if (playerChoice === computerChoice) {
                result = "It's a tie.";
                gameResult = 'draw';
            } else if (
                (playerChoice === 'rock' && computerChoice === 'scissors')
                || (playerChoice === 'paper' && computerChoice === 'rock')
                || (playerChoice === 'scissors' && computerChoice === 'paper')
            ) {
                result = 'You win!';
                gameResult = 'success';
            } else {
                result = 'Computer wins!';
                gameResult = 'failure';
            }

            statusElement.textContent = `You chose ${names[playerChoice]}. Computer chose ${names[computerChoice]}. ${result}`;
            statusElement.dataset.gameOver = 'true';
            statusElement.dataset.gameResult = gameResult;
        });
    });

    resetButton.addEventListener('click', () => {
        statusElement.textContent = 'Choose your move to start.';
        delete statusElement.dataset.gameOver;
        delete statusElement.dataset.gameResult;
    });
})();
