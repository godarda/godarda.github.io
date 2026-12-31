(() => {
    const pixelStage = document.getElementById('pixel-stage');
    if (pixelStage) {
        const colors = ['red', 'green', 'blue', 'black', 'white'];
        const status = document.getElementById('pixel-status');
        let currentColor = colors.indexOf(pixelStage.dataset.color);
        if (currentColor < 0) currentColor = 0;

        const setColor = (color) => {
            currentColor = colors.indexOf(color);
            pixelStage.dataset.color = color;
            pixelStage.setAttribute('aria-label', `Solid ${color} screen`);
            status.textContent = `${color[0].toUpperCase()}${color.slice(1)} selected. Tap or click the screen to cycle colors; press Escape to leave fullscreen.`;
        };

        document.querySelectorAll('[data-pixel-color]').forEach((button) => {
            button.addEventListener('click', () => setColor(button.dataset.pixelColor));
        });

        pixelStage.addEventListener('click', () => {
            setColor(colors[(currentColor + 1) % colors.length]);
        });

        document.getElementById('pixel-fullscreen').addEventListener('click', async () => {
            try {
                if (document.fullscreenElement === pixelStage) {
                    await document.exitFullscreen();
                } else {
                    await pixelStage.requestFullscreen();
                }
            } catch (error) {
                status.textContent = `Fullscreen could not be opened: ${error.message}`;
                status.dataset.state = 'error';
            }
        });

        document.addEventListener('fullscreenchange', () => {
            document.getElementById('pixel-fullscreen').textContent =
                document.fullscreenElement === pixelStage ? 'Exit fullscreen' : 'Fullscreen';
        });
    }

    const fpsOutput = document.getElementById('refresh-fps');
    if (fpsOutput) {
        const startButton = document.getElementById('refresh-start');
        const stopButton = document.getElementById('refresh-stop');
        const status = document.getElementById('refresh-status');
        let animationFrame = 0;
        let frames = 0;
        let startedAt = 0;
        let running = false;

        const stopTest = () => {
            if (!running) return;
            running = false;
            window.cancelAnimationFrame(animationFrame);
            startButton.disabled = false;
            stopButton.disabled = true;
            status.textContent = 'Test stopped. Results are an estimate of the frames delivered to this page.';
        };

        const measureFrame = (now) => {
            if (!running) return;
            frames += 1;
            const elapsed = now - startedAt;
            if (elapsed >= 1000) {
                fpsOutput.value = `${Math.round((frames * 1000) / elapsed)}`;
                frames = 0;
                startedAt = now;
            }
            animationFrame = window.requestAnimationFrame(measureFrame);
        };

        startButton.addEventListener('click', () => {
            if (running) return;
            running = true;
            frames = 0;
            startedAt = performance.now();
            fpsOutput.value = '…';
            startButton.disabled = true;
            stopButton.disabled = false;
            status.textContent = 'Measuring animation frames. Keep this page visible for the best estimate.';
            animationFrame = window.requestAnimationFrame(measureFrame);
        });
        stopButton.addEventListener('click', stopTest);
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopTest();
        });
    }

    const touchGrid = document.getElementById('touch-test-grid');
    if (touchGrid) {
        const columns = 10;
        const rows = 16;
        const touched = new Set();
        const coverage = document.getElementById('touch-coverage');
        const status = document.getElementById('touch-status');
        let drawing = false;

        for (let index = 0; index < columns * rows; index += 1) {
            const cell = document.createElement('span');
            cell.className = 'touch-test-cell';
            cell.setAttribute('aria-hidden', 'true');
            touchGrid.appendChild(cell);
        }

        const markPoint = (event) => {
            const rect = touchGrid.getBoundingClientRect();
            const x = Math.min(Math.max(event.clientX - rect.left, 0), rect.width - 1);
            const y = Math.min(Math.max(event.clientY - rect.top, 0), rect.height - 1);
            const column = Math.floor((x / rect.width) * columns);
            const row = Math.floor((y / rect.height) * rows);
            const index = row * columns + column;
            const cell = touchGrid.children[index];

            if (cell && !touched.has(index)) {
                touched.add(index);
                cell.classList.add('is-touched');
                coverage.value = `${touched.size} of ${columns * rows} cells tested`;
                status.textContent = touched.size === columns * rows
                    ? 'Every grid cell received a touch.'
                    : 'Keep moving across the grid to test more areas.';
            }
        };

        touchGrid.addEventListener('pointerdown', (event) => {
            drawing = true;
            touchGrid.setPointerCapture(event.pointerId);
            markPoint(event);
            event.preventDefault();
        });
        touchGrid.addEventListener('pointermove', (event) => {
            if (drawing) markPoint(event);
        });
        touchGrid.addEventListener('pointerup', () => { drawing = false; });
        touchGrid.addEventListener('pointercancel', () => { drawing = false; });
        touchGrid.addEventListener('lostpointercapture', () => { drawing = false; });

        document.getElementById('touch-reset').addEventListener('click', () => {
            touched.clear();
            touchGrid.querySelectorAll('.is-touched').forEach((cell) => cell.classList.remove('is-touched'));
            coverage.value = `0 of ${columns * rows} cells tested`;
            status.textContent = 'Grid cleared. Touch or drag across it to test again.';
        });
    }
})();
