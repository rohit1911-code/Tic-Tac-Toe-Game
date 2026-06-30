/**
 * sounds.js
 * Synthesizes game sounds dynamically using Web Audio API.
 * Bypasses auto-play blockers by lazy initializing the AudioContext on first play gesture.
 */

import { StorageManager } from './storage.js';

class SoundSynthesizer {
    constructor() {
        this.ctx = null;
        this.muted = StorageManager.isMuted();
    }

    /**
     * Initializes the audio context on demand (browsers require a user gesture)
     */
    initContext() {
        if (!this.ctx) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) {
                this.ctx = new AudioContextClass();
            }
        }
        // Resume context if suspended (common state for new AudioContext)
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggleMute() {
        this.muted = !this.muted;
        StorageManager.setMute(this.muted);
        return this.muted;
    }

    isMuted() {
        return this.muted;
    }

    /**
     * Helper to create oscillator & gain node configuration
     */
    createTone(type, freq, duration, gainStart = 0.1) {
        if (this.muted) return null;
        this.initContext();
        if (!this.ctx) return null;

        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();
        
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        
        gainNode.gain.setValueAtTime(gainStart, this.ctx.currentTime);
        // Exponential decay
        gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
        
        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);
        
        return { osc, gainNode, time: this.ctx.currentTime };
    }

    playClickX() {
        try {
            const tone = this.createTone('sine', 700, 0.08, 0.08);
            if (!tone) return;
            // Pitch sweep down quickly
            tone.osc.frequency.exponentialRampToValueAtTime(400, tone.time + 0.08);
            tone.osc.start(tone.time);
            tone.osc.stop(tone.time + 0.08);
        } catch (e) {
            console.warn("Audio play failed:", e);
        }
    }

    playClickO() {
        try {
            const tone = this.createTone('triangle', 350, 0.12, 0.12);
            if (!tone) return;
            // Pitch sweep up slightly
            tone.osc.frequency.exponentialRampToValueAtTime(450, tone.time + 0.12);
            tone.osc.start(tone.time);
            tone.osc.stop(tone.time + 0.12);
        } catch (e) {
            console.warn("Audio play failed:", e);
        }
    }

    playRestart() {
        try {
            const tone = this.createTone('sine', 150, 0.25, 0.1);
            if (!tone) return;
            // Sweep up rapidly
            tone.osc.frequency.exponentialRampToValueAtTime(800, tone.time + 0.25);
            tone.osc.start(tone.time);
            tone.osc.stop(tone.time + 0.25);
        } catch (e) {
            console.warn("Audio play failed:", e);
        }
    }

    playDraw() {
        try {
            const tone = this.createTone('triangle', 300, 0.4, 0.15);
            if (!tone) return;
            // Descending detune sweep
            tone.osc.frequency.setValueAtTime(300, tone.time);
            tone.osc.frequency.linearRampToValueAtTime(150, tone.time + 0.35);
            
            // Add a sub osc for depth
            const subOsc = this.ctx.createOscillator();
            const subGain = this.ctx.createGain();
            subOsc.type = 'sawtooth';
            subOsc.frequency.setValueAtTime(145, tone.time);
            subOsc.frequency.linearRampToValueAtTime(75, tone.time + 0.35);
            subGain.gain.setValueAtTime(0.04, tone.time);
            subGain.gain.exponentialRampToValueAtTime(0.0001, tone.time + 0.4);
            
            subOsc.connect(subGain);
            subGain.connect(this.ctx.destination);
            
            tone.osc.start(tone.time);
            subOsc.start(tone.time);
            tone.osc.stop(tone.time + 0.4);
            subOsc.stop(tone.time + 0.4);
        } catch (e) {
            console.warn("Audio play failed:", e);
        }
    }

    playWin() {
        try {
            if (this.muted) return;
            this.initContext();
            if (!this.ctx) return;

            const now = this.ctx.currentTime;
            
            // Simple major arpeggio sequence (C4, E4, G4, C5)
            const notes = [261.63, 329.63, 392.00, 523.25];
            const delays = [0, 0.1, 0.2, 0.3];
            const noteDuration = 0.35;

            notes.forEach((freq, index) => {
                const noteTime = now + delays[index];
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                
                // Use triangle for a retro warmth, square for cyberpunk retro synth
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, noteTime);
                
                // Add a small pitch bend on the final high note
                if (index === notes.length - 1) {
                    osc.frequency.setValueAtTime(freq, noteTime);
                    osc.frequency.exponentialRampToValueAtTime(freq * 1.05, noteTime + noteDuration);
                }

                gain.gain.setValueAtTime(0.08, noteTime);
                gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + noteDuration);
                
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                
                osc.start(noteTime);
                osc.stop(noteTime + noteDuration);
            });
        } catch (e) {
            console.warn("Audio play failed:", e);
        }
    }
}

export const Sounds = new SoundSynthesizer();
