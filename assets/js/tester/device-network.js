(() => {
    const setError = (element, message) => {
        element.textContent = message;
        element.dataset.state = 'error';
    };

    const requestMotionPermission = async (eventName) => {
        const eventType = window[eventName];
        if (!eventType) throw new Error('Motion sensors are not available in this browser.');
        if (typeof eventType.requestPermission === 'function') {
            const permission = await eventType.requestPermission();
            if (permission !== 'granted') throw new Error('Sensor permission was not granted.');
        }
    };

    const vibrationStart = document.getElementById('vibration-start');
    if (vibrationStart) {
        const stopButton = document.getElementById('vibration-stop');
        const status = document.getElementById('vibration-status');
        const output = document.getElementById('vibration-value');
        const canvas = document.getElementById('vibration-chart');
        const context = canvas.getContext('2d');
        const readings = [];
        let listening = false;
        let lastMotionAt = 0;

        const resizeChart = () => {
            const ratio = window.devicePixelRatio || 1;
            const rect = canvas.getBoundingClientRect();
            canvas.width = Math.max(1, Math.round(rect.width * ratio));
            canvas.height = Math.max(1, Math.round(rect.height * ratio));
        };

        const drawChart = () => {
            const width = canvas.width;
            const height = canvas.height;
            context.clearRect(0, 0, width, height);
            context.strokeStyle = getComputedStyle(canvas).borderColor;
            context.lineWidth = Math.max(1, window.devicePixelRatio || 1);
            context.beginPath();
            context.moveTo(0, height / 2);
            context.lineTo(width, height / 2);
            context.stroke();

            if (readings.length < 2) return;
            context.strokeStyle = getComputedStyle(document.querySelector('.tester-reading')).color;
            context.lineWidth = 2 * (window.devicePixelRatio || 1);
            context.beginPath();
            readings.forEach((value, index) => {
                const x = (index / (readings.length - 1)) * width;
                const y = height / 2 - Math.max(-1, Math.min(1, value / 10)) * (height * 0.42);
                if (index === 0) context.moveTo(x, y);
                else context.lineTo(x, y);
            });
            context.stroke();
        };

        const onMotion = (event) => {
            const acceleration = event.acceleration;
            const gravity = event.accelerationIncludingGravity;
            let magnitude;
            if (acceleration && [acceleration.x, acceleration.y, acceleration.z].every(Number.isFinite)) {
                magnitude = Math.hypot(acceleration.x, acceleration.y, acceleration.z);
            } else if (gravity && [gravity.x, gravity.y, gravity.z].every(Number.isFinite)) {
                magnitude = Math.abs(Math.hypot(gravity.x, gravity.y, gravity.z) - 9.81);
            } else {
                return;
            }
            lastMotionAt = performance.now();
            readings.push(magnitude);
            if (readings.length > 120) readings.shift();
            output.value = magnitude.toFixed(2);
            drawChart();
        };

        vibrationStart.addEventListener('click', async () => {
            try {
                await requestMotionPermission('DeviceMotionEvent');
                resizeChart();
                window.addEventListener('resize', resizeChart);
                window.addEventListener('devicemotion', onMotion);
                listening = true;
                vibrationStart.disabled = true;
                stopButton.disabled = false;
                status.textContent = 'Waiting for motion readings. Sensor support varies by browser and device.';
                delete status.dataset.state;
                window.setTimeout(() => {
                    if (listening && !lastMotionAt) {
                        status.textContent = 'No motion readings received yet. Check device support and browser permissions.';
                    }
                }, 3000);
            } catch (error) {
                setError(status, error.message);
            }
        });

        stopButton.addEventListener('click', () => {
            listening = false;
            window.removeEventListener('devicemotion', onMotion);
            window.removeEventListener('resize', resizeChart);
            vibrationStart.disabled = false;
            stopButton.disabled = true;
            status.textContent = 'Motion test stopped.';
        });
        window.addEventListener('pagehide', () => window.removeEventListener('devicemotion', onMotion));
    }

    const levelStart = document.getElementById('level-start');
    if (levelStart) {
        const stopButton = document.getElementById('level-stop');
        const status = document.getElementById('level-status');
        const bubble = document.getElementById('bubble-level-bubble');
        const level = document.getElementById('bubble-level');
        const rollOutput = document.getElementById('level-roll');
        const pitchOutput = document.getElementById('level-pitch');
        let listening = false;

        const onOrientation = (event) => {
            if (!Number.isFinite(event.beta) || !Number.isFinite(event.gamma)) return;
            const pitch = Math.max(-90, Math.min(90, event.beta));
            const roll = Math.max(-90, Math.min(90, event.gamma));
            const x = Math.max(-78, Math.min(78, roll * 1.15));
            const y = Math.max(-78, Math.min(78, pitch * 1.15));
            bubble.style.transform = `translate(${x}px, ${y}px)`;
            rollOutput.value = `${roll.toFixed(1)}°`;
            pitchOutput.value = `${pitch.toFixed(1)}°`;
            level.setAttribute('aria-label', `Tilt: ${roll.toFixed(1)} degrees left or right, ${pitch.toFixed(1)} degrees front or back`);
            status.textContent = Math.abs(roll) < 1.5 && Math.abs(pitch) < 1.5
                ? 'Nearly level according to the device sensors.'
                : 'Adjust the device until the bubble is near the center.';
        };

        levelStart.addEventListener('click', async () => {
            try {
                await requestMotionPermission('DeviceOrientationEvent');
                window.addEventListener('deviceorientation', onOrientation);
                listening = true;
                levelStart.disabled = true;
                stopButton.disabled = false;
                status.textContent = 'Waiting for tilt readings. Sensor support varies by browser and device.';
                delete status.dataset.state;
                window.setTimeout(() => {
                    if (listening && rollOutput.value === '—') {
                        status.textContent = 'No tilt readings received yet. Check device support and browser permissions.';
                    }
                }, 3000);
            } catch (error) {
                setError(status, error.message);
            }
        });

        stopButton.addEventListener('click', () => {
            listening = false;
            window.removeEventListener('deviceorientation', onOrientation);
            levelStart.disabled = false;
            stopButton.disabled = true;
            status.textContent = 'Tilt test stopped.';
        });
        window.addEventListener('pagehide', () => window.removeEventListener('deviceorientation', onOrientation));
    }

    const webcamStart = document.getElementById('webcam-start');
    if (webcamStart) {
        const stopButton = document.getElementById('webcam-stop');
        const video = document.getElementById('webcam-preview');
        const resolution = document.getElementById('webcam-resolution');
        const fps = document.getElementById('webcam-fps');
        const status = document.getElementById('webcam-status');
        let stream;

        const stopCamera = () => {
            if (stream) {
                stream.getTracks().forEach((track) => track.stop());
                stream = null;
            }
            video.pause();
            video.srcObject = null;
            video.hidden = true;
            resolution.value = '—';
            fps.value = '—';
            webcamStart.disabled = false;
            stopButton.disabled = true;
        };

        webcamStart.addEventListener('click', async () => {
            webcamStart.disabled = true;
            try {
                if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                    throw new Error('Camera access is not available in this browser or page context.');
                }
                stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
                const track = stream.getVideoTracks()[0];
                const settings = track.getSettings();
                video.srcObject = stream;
                video.hidden = false;
                await video.play();
                resolution.value = `${settings.width || video.videoWidth} × ${settings.height || video.videoHeight}`;
                fps.value = Number.isFinite(settings.frameRate) ? `${settings.frameRate.toFixed(1)} FPS` : 'Not reported';
                webcamStart.disabled = true;
                stopButton.disabled = false;
                status.textContent = 'Camera preview is live in this tab only.';
                delete status.dataset.state;
                track.addEventListener('ended', () => {
                    stopCamera();
                    status.textContent = 'Camera stream ended.';
                }, { once: true });
            } catch (error) {
                stopCamera();
                setError(status, `Camera could not be started: ${error.message}`);
            }
        });

        stopButton.addEventListener('click', () => {
            stopCamera();
            status.textContent = 'Camera stopped.';
        });
        window.addEventListener('pagehide', stopCamera);
    }

    const networkStart = document.getElementById('network-start');
    if (networkStart) {
        const stopButton = document.getElementById('network-stop');
        const latencyOutput = document.getElementById('network-latency');
        const jitterOutput = document.getElementById('network-jitter');
        const samplesOutput = document.getElementById('network-samples');
        const status = document.getElementById('network-status');
        let controller;
        let running = false;

        const stopTest = () => {
            if (!running) return;
            running = false;
            if (controller) controller.abort();
            networkStart.disabled = false;
            stopButton.disabled = true;
        };

        networkStart.addEventListener('click', async () => {
            if (running) return;
            running = true;
            controller = new AbortController();
            networkStart.disabled = true;
            stopButton.disabled = false;
            latencyOutput.value = '—';
            jitterOutput.value = '—';
            samplesOutput.value = '0 / 8';
            status.textContent = 'Measuring response time to this site…';
            delete status.dataset.state;

            const timings = [];
            try {
                for (let index = 0; index < 8 && running; index += 1) {
                    const url = new URL('/assets/tester/ping.txt', window.location.origin);
                    url.searchParams.set('sample', `${Date.now()}-${index}`);
                    const startedAt = performance.now();
                    const response = await fetch(url, {
                        cache: 'no-store',
                        credentials: 'same-origin',
                        signal: controller.signal
                    });
                    if (!response.ok) throw new Error(`The GoDarda endpoint returned HTTP ${response.status}.`);
                    await response.arrayBuffer();
                    timings.push(performance.now() - startedAt);
                    samplesOutput.value = `${timings.length} / 8`;
                    await new Promise((resolve) => window.setTimeout(resolve, 120));
                }

                if (running && timings.length > 0) {
                    const average = timings.reduce((sum, value) => sum + value, 0) / timings.length;
                    const differences = timings.slice(1).map((value, index) => Math.abs(value - timings[index]));
                    const jitter = differences.length
                        ? differences.reduce((sum, value) => sum + value, 0) / differences.length
                        : 0;
                    latencyOutput.value = `${average.toFixed(1)} ms`;
                    jitterOutput.value = `${jitter.toFixed(1)} ms`;
                    status.textContent = 'Test complete. Results measure this browser’s round trip to the GoDarda host.';
                }
            } catch (error) {
                if (error.name === 'AbortError') {
                    status.textContent = 'Test stopped.';
                } else {
                    setError(status, `Network test failed: ${error.message}`);
                }
            } finally {
                running = false;
                networkStart.disabled = false;
                stopButton.disabled = true;
                controller = null;
            }
        });

        stopButton.addEventListener('click', stopTest);
        window.addEventListener('pagehide', stopTest);
    }
})();
