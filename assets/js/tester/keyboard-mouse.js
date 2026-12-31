(() => {
    const keyboard = document.getElementById('keyboard-test');
    if (keyboard) {
        const rows = [
            [
                ['Escape', 'Esc'], ['F1', 'F1'], ['F2', 'F2'], ['F3', 'F3'], ['F4', 'F4'],
                ['F5', 'F5'], ['F6', 'F6'], ['F7', 'F7'], ['F8', 'F8'], ['F9', 'F9'],
                ['F10', 'F10'], ['F11', 'F11'], ['F12', 'F12']
            ],
            [
                ['Backquote', '`'], ['Digit1', '1'], ['Digit2', '2'], ['Digit3', '3'], ['Digit4', '4'],
                ['Digit5', '5'], ['Digit6', '6'], ['Digit7', '7'], ['Digit8', '8'], ['Digit9', '9'],
                ['Digit0', '0'], ['Minus', '-'], ['Equal', '='], ['Backspace', '⌫', 'wide']
            ],
            [
                ['Tab', 'Tab', 'wide'], ['KeyQ', 'Q'], ['KeyW', 'W'], ['KeyE', 'E'], ['KeyR', 'R'],
                ['KeyT', 'T'], ['KeyY', 'Y'], ['KeyU', 'U'], ['KeyI', 'I'], ['KeyO', 'O'],
                ['KeyP', 'P'], ['BracketLeft', '['], ['BracketRight', ']'], ['Backslash', '\\\\', 'wide']
            ],
            [
                ['CapsLock', 'Caps', 'wide'], ['KeyA', 'A'], ['KeyS', 'S'], ['KeyD', 'D'], ['KeyF', 'F'],
                ['KeyG', 'G'], ['KeyH', 'H'], ['KeyJ', 'J'], ['KeyK', 'K'], ['KeyL', 'L'],
                ['Semicolon', ';'], ['Quote', "'"], ['Enter', 'Enter', 'wide']
            ],
            [
                ['ShiftLeft', 'Shift', 'wide'], ['KeyZ', 'Z'], ['KeyX', 'X'], ['KeyC', 'C'], ['KeyV', 'V'],
                ['KeyB', 'B'], ['KeyN', 'N'], ['KeyM', 'M'], ['Comma', ','], ['Period', '.'],
                ['Slash', '/'], ['ShiftRight', 'Shift', 'wide']
            ],
            [
                ['ControlLeft', 'Ctrl', 'wide'], ['MetaLeft', 'Win', 'wide'], ['AltLeft', 'Alt', 'wide'],
                ['Space', 'Space', 'space'], ['AltRight', 'Alt', 'wide'], ['MetaRight', 'Win', 'wide'],
                ['ContextMenu', 'Menu', 'wide'], ['ControlRight', 'Ctrl', 'wide']
            ]
        ];

        rows.forEach((row) => {
            const rowElement = document.createElement('div');
            rowElement.className = 'keyboard-row';
            row.forEach(([code, label, size]) => {
                const keyElement = document.createElement('span');
                keyElement.className = 'keyboard-key';
                keyElement.dataset.code = code;
                keyElement.textContent = label;
                if (size === 'wide') keyElement.dataset.wide = 'true';
                if (size === 'space') keyElement.dataset.space = 'true';
                keyElement.setAttribute('aria-hidden', 'true');
                rowElement.appendChild(keyElement);
            });
            keyboard.appendChild(rowElement);
        });

        const status = document.getElementById('keyboard-status');
        const isEditable = (target) => target instanceof HTMLElement && (
            target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
        );

        window.addEventListener('keydown', (event) => {
            if (isEditable(event.target)) return;
            const key = keyboard.querySelector(`[data-code="${CSS.escape(event.code)}"]`);
            if (key) {
                key.classList.add('is-pressed');
                status.textContent = `${key.textContent} detected (${event.code}).`;
            }
        });
        window.addEventListener('keyup', (event) => {
            const key = keyboard.querySelector(`[data-code="${CSS.escape(event.code)}"]`);
            if (key) key.classList.remove('is-pressed');
        });
        window.addEventListener('blur', () => {
            keyboard.querySelectorAll('.is-pressed').forEach((key) => key.classList.remove('is-pressed'));
        });
    }

    const mouseTarget = document.getElementById('mouse-click-target');
    if (mouseTarget) {
        const clickCount = document.getElementById('mouse-click-count');
        const doubleCount = document.getElementById('mouse-double-count');
        const scrollDistance = document.getElementById('mouse-scroll-distance');
        const scrollArea = document.getElementById('mouse-scroll-test');
        const status = document.getElementById('mouse-status');
        let clicks = 0;
        let fastPairs = 0;
        let lastClickAt = 0;
        let previousScrollTop = scrollArea.scrollTop;
        let totalScroll = 0;

        mouseTarget.addEventListener('click', () => {
            const now = performance.now();
            clicks += 1;
            if (lastClickAt > 0 && now - lastClickAt < 300) fastPairs += 1;
            lastClickAt = now;
            clickCount.value = `${clicks}`;
            doubleCount.value = `${fastPairs}`;
            status.textContent = fastPairs
                ? `${fastPairs} fast click pair${fastPairs === 1 ? '' : 's'} detected.`
                : 'No fast click pairs detected.';
        });

        scrollArea.addEventListener('scroll', () => {
            totalScroll += Math.abs(scrollArea.scrollTop - previousScrollTop);
            previousScrollTop = scrollArea.scrollTop;
            scrollDistance.value = `${Math.round(totalScroll)} px`;
        });

        document.getElementById('mouse-reset').addEventListener('click', () => {
            clicks = 0;
            fastPairs = 0;
            lastClickAt = 0;
            previousScrollTop = scrollArea.scrollTop;
            totalScroll = 0;
            clickCount.value = '0';
            doubleCount.value = '0';
            scrollDistance.value = '0 px';
            status.textContent = 'Test counters reset.';
        });
    }
})();
