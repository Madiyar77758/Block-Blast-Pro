class SoundManager {
    private ctx: AudioContext | null = null;
    private masterGain: GainNode | null = null;
    private isMuted: boolean = false;

    constructor() {
        // Lazy init
    }

    private init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            this.ctx = new AudioContext();
            this.masterGain = this.ctx.createGain();
            this.masterGain.connect(this.ctx.destination);
            this.masterGain.gain.value = 0.3; // Master volume
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    public setMuted(muted: boolean) {
        this.isMuted = muted;
        if (this.masterGain) {
            this.masterGain.gain.value = muted ? 0 : 0.3;
        }
    }

    // Helper: Play a simple oscillator tone
    private playTone(freq: number, type: OscillatorType, startTime: number, duration: number, vol: number = 1) {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = type;
        osc.frequency.setValueAtTime(freq, startTime);
        
        gain.gain.setValueAtTime(vol, startTime);
        gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);
        
        osc.start(startTime);
        osc.stop(startTime + duration);
    }

    public playPickup() {
        this.init();
        if (this.isMuted || !this.ctx) return;
        const t = this.ctx.currentTime;
        this.playTone(400, 'sine', t, 0.1, 0.5);
        this.playTone(600, 'sine', t + 0.05, 0.1, 0.3);
    }

    public playDrop() {
        this.init();
        if (this.isMuted || !this.ctx) return;
        const t = this.ctx.currentTime;
        // Thud sound
        this.playTone(150, 'triangle', t, 0.1, 0.8);
        this.playTone(100, 'sine', t, 0.15, 0.8);
    }

    public playError() {
        this.init();
        if (this.isMuted || !this.ctx) return;
        const t = this.ctx.currentTime;
        this.playTone(150, 'sawtooth', t, 0.2, 0.5);
        this.playTone(100, 'sawtooth', t + 0.1, 0.2, 0.5);
    }

    public playClear(count: number, combo: number) {
        this.init();
        if (this.isMuted || !this.ctx) return;
        const t = this.ctx.currentTime;
        
        // Base chord for clear
        const baseFreq = 300 + (combo * 50);
        this.playTone(baseFreq, 'sine', t, 0.3, 0.6);
        this.playTone(baseFreq * 1.25, 'sine', t + 0.05, 0.3, 0.5); // Major 3rd
        this.playTone(baseFreq * 1.5, 'sine', t + 0.1, 0.3, 0.4);  // Perfect 5th

        // "Sparkle" effect for multiple lines
        if (count > 1) {
            for(let i=0; i<5; i++) {
                this.playTone(800 + (i*200), 'triangle', t + (i*0.05), 0.1, 0.2);
            }
        }
    }

    public playGameOver() {
        this.init();
        if (this.isMuted || !this.ctx) return;
        const t = this.ctx.currentTime;
        this.playTone(300, 'sawtooth', t, 0.4, 0.5);
        this.playTone(250, 'sawtooth', t + 0.3, 0.4, 0.5);
        this.playTone(200, 'sawtooth', t + 0.6, 0.6, 0.5);
        this.playTone(150, 'sawtooth', t + 1.0, 1.0, 0.5);
    }

    public playLevelUp() {
        this.init();
        if (this.isMuted || !this.ctx) return;
        const t = this.ctx.currentTime;
        // Fanfare
        const melody = [523.25, 659.25, 783.99, 1046.50]; // C E G C
        melody.forEach((freq, i) => {
             this.playTone(freq, 'square', t + (i*0.1), 0.3, 0.2);
        });
    }
}

export const soundManager = new SoundManager();
