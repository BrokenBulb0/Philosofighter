// 8-bit audio system using Web Audio API
class AudioManager {
    constructor() {
        this.audioContext = null;
        this.sounds = {};
        this.currentMusic = null;
        this.masterVolume = 0.3;
        this.initializeAudio();
    }

    async initializeAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.createSounds();
        } catch (error) {
            console.warn('Audio not supported:', error);
        }
    }

    // Create 8-bit style sound effects using oscillators
    createSounds() {
        this.sounds = {
            // Menu navigation - enhanced 8-bit style
            menuSelect: () => this.createMenuSelectSound(),
            menuConfirm: () => this.createMenuConfirmSound(),
            
            // Fighting sounds - more realistic 8-bit combat
            punch: () => this.createPunchSound(),
            kick: () => this.createKickSound(),
            block: () => this.createBlockSound(),
            
            // Special attack sounds - unique per philosopher
            socraticMethod: () => this.createSocraticSound(),
            willToPower: () => this.createWillToPowerSound(),
            categoricalImperative: () => this.createCategoricalSound(),
            ideology: () => this.createIdeologySound(),
            panopticon: () => this.createPanopticonSound(),
            cogito: () => this.createCogitoSound(),
            existentialDread: () => this.createExistentialSound(),
            languageGame: () => this.createLanguageGameSound(),
            
            // Game events - more dramatic
            roundStart: () => this.createRoundStartFanfare(),
            victory: () => this.createVictoryFanfare(),
            defeat: () => this.createDefeatSound(),
            timeWarning: () => this.createTimeWarningSound(),
            
            // Background music themes
            titleTheme: () => this.createDiesIrae(),
            fightTheme: () => this.createFightMusic(),
        };
    }

    createTone(frequency, duration, waveType = 'sine') {
        if (!this.audioContext) return null;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        oscillator.type = waveType;
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.masterVolume * 0.3, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
        
        return oscillator;
    }

    createNoise(duration, intensity = 1.0) {
        if (!this.audioContext) return null;

        const bufferSize = this.audioContext.sampleRate * duration;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * intensity;
        }
        
        const source = this.audioContext.createBufferSource();
        const gainNode = this.audioContext.createGain();
        
        source.buffer = buffer;
        source.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        gainNode.gain.setValueAtTime(this.masterVolume * 0.2, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
        
        source.start();
        
        return source;
    }

    createMelody(frequencies, noteDuration) {
        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                this.createTone(freq, noteDuration, 'square');
            }, index * noteDuration * 1000);
        });
    }

    createChord(frequencies, duration) {
        frequencies.forEach(freq => {
            this.createTone(freq, duration, 'sine');
        });
    }

    createDescendingTone(startFreq, endFreq, duration) {
        if (!this.audioContext) return null;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(startFreq, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(endFreq, this.audioContext.currentTime + duration);
        oscillator.type = 'sawtooth';
        
        gainNode.gain.setValueAtTime(this.masterVolume * 0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + duration);
        
        return oscillator;
    }

    createRandomBeeps(count, duration) {
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const freq = 400 + Math.random() * 800;
                this.createTone(freq, duration, 'square');
            }, i * duration * 200);
        }
    }

    createFanfare() {
        const notes = [523, 659, 784, 1047, 1319]; // C5, E5, G5, C6, E6
        notes.forEach((freq, index) => {
            setTimeout(() => {
                this.createTone(freq, 0.3, 'triangle');
            }, index * 150);
        });
    }

    createVictoryFanfare() {
        const melody = [523, 659, 784, 1047, 1319, 1568]; // Victory melody
        melody.forEach((freq, index) => {
            setTimeout(() => {
                this.createTone(freq, 0.4, 'square');
            }, index * 200);
        });
    }

    createDefeatSound() {
        const melody = [523, 466, 415, 370, 330]; // Descending defeat melody
        melody.forEach((freq, index) => {
            setTimeout(() => {
                this.createTone(freq, 0.5, 'sawtooth');
            }, index * 300);
        });
    }

    // 8-bit version of Mozart's Dies Irae with harmony
    createDiesIrae() {
        const diesIraeMelody = [
            { freq: 294, duration: 0.5 }, // D4
            { freq: 294, duration: 0.5 }, // D4
            { freq: 330, duration: 1.0 }, // E4
            { freq: 294, duration: 0.5 }, // D4
            { freq: 330, duration: 0.5 }, // E4
            { freq: 370, duration: 1.0 }, // F#4
            { freq: 370, duration: 1.0 }, // F#4
            { freq: 415, duration: 0.5 }, // G#4
            { freq: 370, duration: 0.5 }, // F#4
            { freq: 330, duration: 0.5 }, // E4
            { freq: 294, duration: 1.5 }, // D4
        ];

        // Bass line harmony
        const bassLine = [
            { freq: 147, duration: 0.5 }, // D3
            { freq: 147, duration: 0.5 }, // D3
            { freq: 165, duration: 1.0 }, // E3
            { freq: 147, duration: 0.5 }, // D3
            { freq: 165, duration: 0.5 }, // E3
            { freq: 185, duration: 1.0 }, // F#3
            { freq: 185, duration: 1.0 }, // F#3
            { freq: 208, duration: 0.5 }, // G#3
            { freq: 185, duration: 0.5 }, // F#3
            { freq: 165, duration: 0.5 }, // E3
            { freq: 147, duration: 1.5 }, // D3
        ];

        let currentTime = 0;
        diesIraeMelody.forEach((note, index) => {
            setTimeout(() => {
                // Main melody
                this.createTone(note.freq, note.duration, 'square');
                
                // Bass harmony
                if (bassLine[index]) {
                    this.createTone(bassLine[index].freq, bassLine[index].duration, 'sawtooth');
                }
                
                // Add ethereal pad on certain notes
                if (index % 3 === 0) {
                    this.createTone(note.freq * 2, note.duration * 2, 'sine');
                }
            }, currentTime * 1000);
            currentTime += note.duration;
        });

        // Loop the melody
        setTimeout(() => {
            if (this.currentMusic === 'dies_irae') {
                this.createDiesIrae();
            }
        }, (currentTime + 2) * 1000);
    }

    createFightMusic() {
        // Intense 8-bit fighting theme with layers
        const fightMelody = [
            330, 370, 415, 466, 523, 466, 415, 370,
            330, 415, 523, 659, 784, 659, 523, 415,
            659, 784, 880, 988, 1047, 988, 880, 784,
            659, 523, 415, 330, 277, 330, 415, 523
        ];

        const bassLine = [
            82, 92, 104, 116, 131, 116, 104, 92,
            82, 104, 131, 165, 196, 165, 131, 104,
            165, 196, 220, 247, 262, 247, 220, 196,
            165, 131, 104, 82, 69, 82, 104, 131
        ];

        const drumBeats = [1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1];

        fightMelody.forEach((freq, index) => {
            setTimeout(() => {
                // Main melody
                this.createTone(freq, 0.15, 'square');
                
                // Bass line
                if (bassLine[index]) {
                    this.createTone(bassLine[index], 0.3, 'sawtooth');
                }
                
                // Drum hits using noise
                if (drumBeats[index % drumBeats.length]) {
                    this.createNoise(0.05, 0.3);
                }
                
                // Harmony layer
                if (index % 2 === 0) {
                    this.createTone(freq * 1.5, 0.1, 'triangle');
                }
                
                // Power chord on accents
                if (index % 8 === 0) {
                    this.createChord([freq, freq * 1.25, freq * 1.5], 0.4);
                }
            }, index * 200);
        });

        // Loop the fight music
        setTimeout(() => {
            if (this.currentMusic === 'fight') {
                this.createFightMusic();
            }
        }, fightMelody.length * 200 + 1000);
    }

    // Enhanced sound effects for better 8-bit experience
    createMenuSelectSound() {
        this.createTone(800, 0.1, 'square');
        setTimeout(() => this.createTone(1000, 0.05, 'square'), 50);
    }

    createMenuConfirmSound() {
        const melody = [800, 1000, 1200, 1500];
        melody.forEach((freq, i) => {
            setTimeout(() => this.createTone(freq, 0.1, 'square'), i * 50);
        });
    }

    createPunchSound() {
        // Layered punch sound
        this.createNoise(0.08, 1.0);
        this.createTone(120, 0.05, 'square');
        setTimeout(() => this.createTone(80, 0.03, 'square'), 30);
    }

    createKickSound() {
        this.createNoise(0.12, 1.5);
        this.createTone(90, 0.08, 'sawtooth');
        this.createTone(200, 0.04, 'triangle');
    }

    createBlockSound() {
        this.createTone(400, 0.1, 'sawtooth');
        this.createTone(600, 0.08, 'square');
        this.createNoise(0.05, 0.3);
    }

    createSocraticSound() {
        // Question-like ascending melody
        const questions = [400, 500, 600, 800, 1000];
        questions.forEach((freq, i) => {
            setTimeout(() => {
                this.createTone(freq, 0.15, 'sine');
                this.createTone(freq * 1.5, 0.1, 'triangle');
            }, i * 100);
        });
    }

    createWillToPowerSound() {
        // Powerful, rising chord progression
        const powerChords = [
            [165, 220, 330], // A minor
            [196, 247, 370], // B minor  
            [220, 277, 415]  // C# minor
        ];
        powerChords.forEach((chord, i) => {
            setTimeout(() => {
                this.createChord(chord, 0.4);
                this.createNoise(0.1, 0.8);
            }, i * 150);
        });
    }

    createCategoricalSound() {
        // Structured, mathematical melody
        const sequence = [440, 523, 659, 784, 880, 784, 659, 523];
        sequence.forEach((freq, i) => {
            setTimeout(() => {
                this.createTone(freq, 0.12, 'square');
                if (i % 2 === 0) {
                    this.createTone(freq / 2, 0.24, 'sawtooth');
                }
            }, i * 80);
        });
    }

    createIdeologySound() {
        // Chaotic, disruptive sounds
        for (let i = 0; i < 8; i++) {
            setTimeout(() => {
                const freq = 200 + Math.random() * 800;
                this.createTone(freq, 0.1, 'sawtooth');
                this.createNoise(0.05, 1.5);
            }, i * 50);
        }
    }

    createPanopticonSound() {
        // Surveillance-like sweeping tone
        this.createDescendingTone(1000, 200, 0.8);
        setTimeout(() => this.createDescendingTone(800, 150, 0.6), 200);
        setTimeout(() => this.createDescendingTone(600, 100, 0.4), 400);
        
        // Echo effect
        setTimeout(() => {
            this.createTone(300, 0.5, 'sine');
        }, 600);
    }

    createCogitoSound() {
        // Thoughtful, contemplative melody
        const contemplation = [523, 659, 784, 659, 523, 415, 523];
        contemplation.forEach((freq, i) => {
            setTimeout(() => {
                this.createTone(freq, 0.2, 'sine');
                this.createTone(freq * 0.5, 0.3, 'triangle');
            }, i * 150);
        });
    }

    createExistentialSound() {
        // Deep, brooding descending tones
        this.createDescendingTone(400, 100, 1.2);
        setTimeout(() => this.createDescendingTone(300, 80, 1.0), 300);
        setTimeout(() => this.createDescendingTone(200, 60, 0.8), 600);
        
        // Add some void-like noise
        setTimeout(() => this.createNoise(0.5, 0.3), 200);
    }

    createLanguageGameSound() {
        // Playful, linguistic-like beeps
        const languages = [600, 650, 580, 720, 660, 590, 640, 610];
        languages.forEach((freq, i) => {
            setTimeout(() => {
                this.createTone(freq, 0.08, 'square');
                if (Math.random() < 0.3) {
                    this.createTone(freq * 1.3, 0.05, 'triangle');
                }
            }, i * 60);
        });
    }

    createRoundStartFanfare() {
        // More dramatic round start
        const fanfare = [
            { freq: 523, duration: 0.3 }, // C5
            { freq: 659, duration: 0.3 }, // E5
            { freq: 784, duration: 0.3 }, // G5
            { freq: 1047, duration: 0.6 } // C6
        ];
        
        fanfare.forEach((note, i) => {
            setTimeout(() => {
                this.createTone(note.freq, note.duration, 'triangle');
                this.createTone(note.freq / 2, note.duration, 'square');
                if (i === fanfare.length - 1) {
                    // Final dramatic chord
                    this.createChord([523, 659, 784, 1047], 1.0);
                }
            }, i * 200);
        });
    }

    createTimeWarningSound() {
        // Urgent warning with pulse
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                this.createTone(1000, 0.1, 'square');
                this.createTone(1200, 0.08, 'triangle');
            }, i * 100);
        }
    }

    playSound(soundName) {
        if (this.sounds[soundName] && this.audioContext && this.audioContext.state === 'running') {
            this.sounds[soundName]();
        }
    }

    playMusic(musicName) {
        this.stopMusic();
        this.currentMusic = musicName;
        
        switch (musicName) {
            case 'dies_irae':
                this.createDiesIrae();
                break;
            case 'fight':
                this.createFightMusic();
                break;
        }
    }

    stopMusic() {
        this.currentMusic = null;
    }

    resumeAudioContext() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    setVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
    }
}

// Global audio manager instance
const audioManager = new AudioManager();
