/**
 * ========================================
 * SOUND.JS - Sound Effects System
 * ========================================
 * Quản lý âm thanh cho game
 */

export class SoundManager {
    constructor() {
        this.enabled = true;
        this.volume = 0.5;
        
        // Sound frequencies cho Web Audio API
        this.sounds = {
            move: { freq: 440, duration: 0.1 },
            capture: { freq: 220, duration: 0.15 },
            check: { freq: 660, duration: 0.2 },
            checkmate: { freq: [330, 440, 550], duration: 0.3 },
            select: { freq: 523, duration: 0.05 },
            invalid: { freq: 200, duration: 0.1 }
        };

        // Khởi tạo Audio Context
        this.audioContext = null;
        this.initAudioContext();
    }

    /**
     * Khởi tạo Web Audio API context
     */
    initAudioContext() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContext();
        } catch (e) {
            console.warn('Web Audio API không được hỗ trợ:', e);
            this.enabled = false;
        }
    }

    /**
     * Phát âm thanh với frequency
     * @param {number|Array} frequency
     * @param {number} duration
     */
    playTone(frequency, duration) {
        if (!this.enabled || !this.audioContext) return;

        // Resume context nếu bị suspend
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        if (Array.isArray(frequency)) {
            // Chord - nhiều nốt cùng lúc
            frequency.forEach((freq, index) => {
                setTimeout(() => this.playSingleTone(freq, duration), index * 50);
            });
        } else {
            this.playSingleTone(frequency, duration);
        }
    }

    /**
     * Phát một nốt đơn
     * @param {number} frequency
     * @param {number} duration
     */
    playSingleTone(frequency, duration) {
        if (!this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';

        // Envelope (fade out)
        const now = this.audioContext.currentTime;
        gainNode.gain.setValueAtTime(this.volume, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);

        oscillator.start(now);
        oscillator.stop(now + duration);
    }

    /**
     * Phát âm di chuyển
     */
    playMove() {
        const sound = this.sounds.move;
        this.playTone(sound.freq, sound.duration);
    }

    /**
     * Phát âm ăn quân
     */
    playCapture() {
        const sound = this.sounds.capture;
        this.playTone(sound.freq, sound.duration);
        
        // Thêm hiệu ứng "crack"
        setTimeout(() => {
            this.playTone(sound.freq * 0.8, sound.duration * 0.5);
        }, 50);
    }

    /**
     * Phát âm chiếu tướng
     */
    playCheck() {
        const sound = this.sounds.check;
        this.playTone(sound.freq, sound.duration);
        
        // Echo effect
        setTimeout(() => {
            this.playTone(sound.freq * 1.2, sound.duration * 0.6);
        }, 100);
    }

    /**
     * Phát âm chiếu hết
     */
    playCheckmate() {
        const sound = this.sounds.checkmate;
        this.playTone(sound.freq, sound.duration);
    }

    /**
     * Phát âm chọn quân
     */
    playSelect() {
        const sound = this.sounds.select;
        this.playTone(sound.freq, sound.duration);
    }

    /**
     * Phát âm nước đi không hợp lệ
     */
    playInvalid() {
        const sound = this.sounds.invalid;
        this.playTone(sound.freq, sound.duration);
    }

    /**
     * Bật/tắt âm thanh
     */
    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    /**
     * Đặt âm lượng
     * @param {number} volume - 0.0 đến 1.0
     */
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
    }

    /**
     * Phát nhạc nền (placeholder)
     * Có thể mở rộng sau để thêm nhạc nền
     */
    playBackgroundMusic() {
        // TODO: Implement background music
        console.log('Background music placeholder');
    }

    /**
     * Dừng nhạc nền
     */
    stopBackgroundMusic() {
        // TODO: Implement
    }
}
