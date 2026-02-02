/**
 * ========================================
 * ANIMATION.JS - Animation Effects
 * ========================================
 * Hiệu ứng animation mượt mà cho quân cờ
 */

export class Animation {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.animations = [];
        this.isAnimating = false;
    }

    /**
     * Animate quân cờ di chuyển
     * @param {Piece} piece
     * @param {number} fromRow
     * @param {number} fromCol
     * @param {number} toRow
     * @param {number} toCol
     * @param {number} duration - Thời gian (ms)
     * @param {Function} onComplete - Callback khi hoàn thành
     */
    animateMove(piece, fromRow, fromCol, toRow, toCol, cellSize, margin, duration = 300, onComplete = null) {
        const startTime = Date.now();
        
        const fromX = margin + fromCol * cellSize;
        const fromY = margin + fromRow * cellSize;
        const toX = margin + toCol * cellSize;
        const toY = margin + toRow * cellSize;

        const animation = {
            piece,
            fromX,
            fromY,
            toX,
            toY,
            startTime,
            duration,
            onComplete
        };

        this.animations.push(animation);

        if (!this.isAnimating) {
            this.runAnimationLoop();
        }
    }

    /**
     * Vòng lặp animation
     */
    runAnimationLoop() {
        this.isAnimating = true;

        const animate = () => {
            const now = Date.now();
            const remainingAnimations = [];

            for (const anim of this.animations) {
                const elapsed = now - anim.startTime;
                const progress = Math.min(elapsed / anim.duration, 1);

                // Easing function (ease-out)
                const easedProgress = 1 - Math.pow(1 - progress, 3);

                // Tính vị trí hiện tại
                const currentX = anim.fromX + (anim.toX - anim.fromX) * easedProgress;
                const currentY = anim.fromY + (anim.toY - anim.fromY) * easedProgress;

                // Lưu vị trí tạm thời
                anim.currentX = currentX;
                anim.currentY = currentY;

                if (progress < 1) {
                    remainingAnimations.push(anim);
                } else {
                    // Animation hoàn thành
                    if (anim.onComplete) {
                        anim.onComplete();
                    }
                }
            }

            this.animations = remainingAnimations;

            if (this.animations.length > 0) {
                requestAnimationFrame(animate);
            } else {
                this.isAnimating = false;
            }
        };

        requestAnimationFrame(animate);
    }

    /**
     * Lấy vị trí animation hiện tại của quân
     * @param {Piece} piece
     * @returns {Object|null} {x, y} hoặc null
     */
    getAnimatingPosition(piece) {
        const anim = this.animations.find(a => a.piece === piece);
        return anim ? { x: anim.currentX, y: anim.currentY } : null;
    }

    /**
     * Kiểm tra có đang animate không
     * @returns {boolean}
     */
    hasActiveAnimations() {
        return this.animations.length > 0;
    }

    /**
     * Dừng tất cả animations
     */
    stopAll() {
        this.animations = [];
        this.isAnimating = false;
    }
}

/**
 * Particle effect cho ăn quân
 */
export class ParticleEffect {
    constructor(ctx) {
        this.ctx = ctx;
        this.particles = [];
    }

    /**
     * Tạo hiệu ứng khi ăn quân
     * @param {number} x
     * @param {number} y
     * @param {string} color
     */
    createCaptureEffect(x, y, color) {
        const particleCount = 20;
        
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount;
            const speed = 2 + Math.random() * 3;
            
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1.0,
                color,
                size: 3 + Math.random() * 3
            });
        }
    }

    /**
     * Update và vẽ particles
     */
    update() {
        this.particles = this.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.1; // Gravity
            p.life -= 0.02;
            
            return p.life > 0;
        });
    }

    /**
     * Vẽ particles
     */
    draw() {
        this.particles.forEach(p => {
            this.ctx.globalAlpha = p.life;
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
        this.ctx.globalAlpha = 1.0;
    }

    /**
     * Có particle đang hoạt động không
     */
    hasActiveParticles() {
        return this.particles.length > 0;
    }
}
