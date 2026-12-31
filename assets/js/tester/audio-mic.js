(() => {
    let audioContext;
    const getAudioContext = () => {
        if (!audioContext) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) throw new Error('Web Audio is not supported by this browser.');
            audioContext = new AudioContextClass();
        }
        return audioContext;
    };

    const speakerStatus = document.getElementById('speaker-status');
    if (speakerStatus) {
        const playChannel = async (pan, label) => {
            try {
                const context = getAudioContext();
                if (!context.createStereoPanner) throw new Error('Stereo channel testing is not supported by this browser.');
                await context.resume();

                const oscillator = context.createOscillator();
                const gain = context.createGain();
                const panner = context.createStereoPanner();
                const now = context.currentTime;

                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(660, now);
                panner.pan.setValueAtTime(pan, now);
                gain.gain.setValueAtTime(0.0001, now);
                gain.gain.exponentialRampToValueAtTime(0.12, now + 0.025);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
                oscillator.connect(gain).connect(panner).connect(context.destination);
                oscillator.onended = () => {
                    oscillator.disconnect();
                    gain.disconnect();
                    panner.disconnect();
                };
                oscillator.start(now);
                oscillator.stop(now + 0.34);
                speakerStatus.textContent = `Playing the ${label} channel at a low level.`;
            } catch (error) {
                speakerStatus.textContent = error.message;
                speakerStatus.dataset.state = 'error';
            }
        };

        document.getElementById('speaker-left').addEventListener('click', () => playChannel(-1, 'left'));
        document.getElementById('speaker-right').addEventListener('click', () => playChannel(1, 'right'));
        document.getElementById('speaker-both').addEventListener('click', () => playChannel(0, 'both'));
    }

    const toneStart = document.getElementById('tone-start');
    if (toneStart) {
        const toneStop = document.getElementById('tone-stop');
        const status = document.getElementById('tone-status');
        let oscillator;
        let gain;
        let timeout;

        const stopTone = () => {
            window.clearTimeout(timeout);
            if (oscillator) {
                oscillator.stop();
                oscillator.disconnect();
                oscillator = null;
            }
            if (gain) {
                gain.disconnect();
                gain = null;
            }
            toneStart.disabled = false;
            toneStop.disabled = true;
        };

        toneStart.addEventListener('click', async () => {
            try {
                const context = getAudioContext();
                await context.resume();
                oscillator = context.createOscillator();
                gain = context.createGain();
                oscillator.type = 'sine';
                oscillator.frequency.value = 165;
                gain.gain.value = 0.06;
                oscillator.connect(gain).connect(context.destination);
                oscillator.start();
                toneStart.disabled = true;
                toneStop.disabled = false;
                status.textContent = 'Playing a low-level 165 Hz tone. It will stop automatically after 5 seconds.';
                delete status.dataset.state;
                timeout = window.setTimeout(() => {
                    stopTone();
                    status.textContent = 'Tone finished. This test cannot confirm or guarantee water or dust removal.';
                }, 5000);
            } catch (error) {
                status.textContent = error.message;
                status.dataset.state = 'error';
            }
        });
        toneStop.addEventListener('click', () => {
            stopTone();
            status.textContent = 'Tone stopped.';
        });
        window.addEventListener('pagehide', stopTone);
    }

    const micStart = document.getElementById('mic-start');
    if (micStart) {
        const micRecord = document.getElementById('mic-record');
        const micStop = document.getElementById('mic-stop');
        const meter = document.querySelector('.tester-meter');
        const meterFill = document.getElementById('mic-meter-fill');
        const status = document.getElementById('mic-status');
        const playback = document.getElementById('mic-playback');
        let stream;
        let meterContext;
        let meterFrame = 0;
        let recorder;
        let recordingTimer = 0;
        let chunks = [];
        let recordingFinishedNaturally = false;
        let playbackUrl;

        const stopMeter = () => {
            window.cancelAnimationFrame(meterFrame);
            meterFill.style.width = '0%';
            meter.setAttribute('aria-valuenow', '0');
        };

        const stopMic = async () => {
            window.clearTimeout(recordingTimer);
            if (recorder && recorder.state === 'recording') {
                recordingFinishedNaturally = false;
                recorder.stop();
            }
            stopMeter();
            if (stream) {
                stream.getTracks().forEach((track) => track.stop());
                stream = null;
            }
            if (meterContext && meterContext.state !== 'closed') {
                await meterContext.close();
                meterContext = null;
            }
            micStart.disabled = false;
            micRecord.disabled = true;
            micStop.disabled = true;
        };

        const updateMeter = (analyser, samples) => {
            analyser.getByteTimeDomainData(samples);
            let sum = 0;
            for (let index = 0; index < samples.length; index += 1) {
                const sample = (samples[index] - 128) / 128;
                sum += sample * sample;
            }
            const level = Math.min(100, Math.round(Math.sqrt(sum / samples.length) * 300));
            meterFill.style.width = `${level}%`;
            meter.setAttribute('aria-valuenow', `${level}`);
            meterFrame = window.requestAnimationFrame(() => updateMeter(analyser, samples));
        };

        micStart.addEventListener('click', async () => {
            micStart.disabled = true;
            try {
                if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                    throw new Error('Microphone access is not available in this browser or page context.');
                }
                stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                if (!AudioContextClass) throw new Error('Live audio metering is not supported by this browser.');

                meterContext = new AudioContextClass();
                await meterContext.resume();
                const source = meterContext.createMediaStreamSource(stream);
                const analyser = meterContext.createAnalyser();
                analyser.fftSize = 512;
                source.connect(analyser);
                updateMeter(analyser, new Uint8Array(analyser.fftSize));
                micRecord.disabled = !window.MediaRecorder;
                micStop.disabled = false;
                status.textContent = window.MediaRecorder
                    ? 'Microphone is active. Speak to test the meter or record a local sample.'
                    : 'Microphone is active, but recording is not supported by this browser.';
                delete status.dataset.state;
            } catch (error) {
                await stopMic();
                status.textContent = `Microphone could not be started: ${error.message}`;
                status.dataset.state = 'error';
            }
        });

        micRecord.addEventListener('click', () => {
            if (!stream || !window.MediaRecorder) return;
            try {
                chunks = [];
                recordingFinishedNaturally = false;
                recorder = new MediaRecorder(stream);
                recorder.addEventListener('dataavailable', (event) => {
                    if (event.data.size > 0) chunks.push(event.data);
                });
                recorder.addEventListener('stop', () => {
                    if (!recordingFinishedNaturally || chunks.length === 0) return;
                    if (playbackUrl) URL.revokeObjectURL(playbackUrl);
                    playbackUrl = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
                    playback.src = playbackUrl;
                    playback.hidden = false;
                    status.textContent = 'Five-second sample ready. Play it here; the recording stays in this tab.';
                });
                recorder.addEventListener('error', (event) => {
                    status.textContent = `Recording failed: ${event.error?.message || 'unknown recording error'}`;
                    status.dataset.state = 'error';
                });
                recorder.start();
                micRecord.disabled = true;
                status.textContent = 'Recording for five seconds…';
                recordingTimer = window.setTimeout(() => {
                    if (recorder && recorder.state === 'recording') {
                        recordingFinishedNaturally = true;
                        recorder.stop();
                        micRecord.disabled = false;
                    }
                }, 5000);
            } catch (error) {
                status.textContent = `Recording could not be started: ${error.message}`;
                status.dataset.state = 'error';
                micRecord.disabled = false;
            }
        });

        micStop.addEventListener('click', async () => {
            await stopMic();
            status.textContent = 'Microphone stopped. The local sample, if recorded, remains available for playback.';
        });
        window.addEventListener('pagehide', () => {
            stopMic();
            if (playbackUrl) URL.revokeObjectURL(playbackUrl);
        });
    }
})();
