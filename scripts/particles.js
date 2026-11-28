(function () {
    'use strict';

    function init() {
        const canvas = document.getElementById('particleCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
        if (!ctx) return;

        const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        const pointer = { x: null, y: null, radius: 140 };

        let particles = [];
        let animationFrameId = null;
        let width = 0;
        let height = 0;
        let accentRgb = '0, 229, 255';
        let secondaryRgb = '157, 107, 255';
        let currentSeason = 'default';

        function syncThemeColors() {
            const target = document.body || document.documentElement;
            const styles = getComputedStyle(target);
            const rgb = styles.getPropertyValue('--accent-rgb').trim();
            const secRgb = styles.getPropertyValue('--accent-secondary-rgb').trim();
            if (rgb) accentRgb = rgb;
            if (secRgb) secondaryRgb = secRgb;
            currentSeason = target.dataset.season || document.documentElement.dataset.season || 'default';
        }

        function resizeCanvas() {
            width = window.innerWidth || document.documentElement.clientWidth;
            height = window.innerHeight || document.documentElement.clientHeight;

            const isMobile = width < 768;
            const maxDpr = isMobile ? 1.25 : 1.5;
            const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            pointer.radius = isMobile ? 115 : 145;
        }

        function debounce(fn, delayMs) {
            let timerId = null;
            return function (...args) {
                clearTimeout(timerId);
                timerId = setTimeout(() => fn.apply(this, args), delayMs);
            };
        }

        function drawSnowflake(x, y, size, angle, opacity) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            ctx.strokeStyle = `rgba(235, 252, 246, ${opacity})`;
            ctx.lineWidth = Math.max(1, size * 0.13);
            ctx.lineCap = 'round';

            for (let i = 0; i < 6; i++) {
                ctx.rotate(Math.PI / 3);
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(0, -size);
                const branchPos = -size * 0.58;
                const branchLen = size * 0.32;
                ctx.moveTo(0, branchPos);
                ctx.lineTo(-branchLen * 0.75, branchPos - branchLen * 0.75);
                ctx.moveTo(0, branchPos);
                ctx.lineTo(branchLen * 0.75, branchPos - branchLen * 0.75);
                ctx.stroke();
            }
            ctx.restore();
        }

        function drawHeart(x, y, size, angle, opacity, useSecondary) {
            const rgb = useSecondary ? secondaryRgb : accentRgb;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            const s = size / 14;
            ctx.scale(s, s);

            ctx.beginPath();
            ctx.moveTo(0, 4);
            ctx.bezierCurveTo(0, 1, -7, -4, -7, -8.5);
            ctx.bezierCurveTo(-7, -12.5, -2.5, -14, 0, -10);
            ctx.bezierCurveTo(2.5, -14, 7, -12.5, 7, -8.5);
            ctx.bezierCurveTo(7, -4, 0, 1, 0, 4);
            ctx.closePath();

            ctx.fillStyle = `rgba(${rgb}, ${opacity})`;
            ctx.fill();
            ctx.restore();
        }

        function drawPumpkin(x, y, size, angle, opacity) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            const s = size / 14;
            ctx.scale(s, s);

            ctx.fillStyle = `rgba(110, 190, 95, ${opacity})`;
            ctx.beginPath();
            ctx.roundRect(-2, -14, 4, 5, 1.5);
            ctx.fill();

            ctx.fillStyle = `rgba(${accentRgb}, ${opacity})`;
            ctx.beginPath();
            ctx.ellipse(-5.5, 0, 6.5, 9.5, -0.1, 0, Math.PI * 2);
            ctx.ellipse(5.5, 0, 6.5, 9.5, 0.1, 0, Math.PI * 2);
            ctx.ellipse(0, 0, 5.5, 10, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = `rgba(255, 238, 150, ${Math.min(1, opacity + 0.25)})`;
            ctx.beginPath();
            ctx.moveTo(-4.8, -1.5);
            ctx.lineTo(-2.2, -4.5);
            ctx.lineTo(-1.2, -1.5);
            ctx.closePath();
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(4.8, -1.5);
            ctx.lineTo(2.2, -4.5);
            ctx.lineTo(1.2, -1.5);
            ctx.closePath();
            ctx.fill();

            ctx.restore();
        }

        function drawStarburst(x, y, size, angle, opacity, useSecondary) {
            const rgb = useSecondary ? secondaryRgb : accentRgb;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);

            const outer = size;
            const inner = size * 0.26;

            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const r = i % 2 === 0 ? outer : inner;
                const theta = (i * Math.PI) / 4;
                const px = Math.cos(theta) * r;
                const py = Math.sin(theta) * r;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();

            ctx.fillStyle = `rgba(${rgb}, ${opacity})`;
            ctx.fill();
            ctx.restore();
        }

        function drawCockade(x, y, size, opacity) {
            ctx.save();
            ctx.translate(x, y);

            ctx.beginPath();
            ctx.arc(0, 0, size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(239, 68, 68, ${opacity})`;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(0, 0, size * 0.66, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(248, 250, 252, ${opacity})`;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(0, 0, size * 0.34, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(52, 211, 153, ${opacity})`;
            ctx.fill();

            ctx.restore();
        }

        function drawGlowingDot(x, y, radius, rgb, opacity) {
            ctx.beginPath();
            ctx.arc(x, y, radius * 2.2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${opacity * 0.16})`;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${opacity})`;
            ctx.fill();
        }

        class Particle {
            constructor() {
                this.reset(true);
            }

            reset(randomY = false) {
                this.x = Math.random() * width;
                this.y = randomY ? Math.random() * height : -20;
                this.vx = (Math.random() - 0.5) * 0.45;
                this.vy = (Math.random() - 0.5) * 0.45;
                this.fallSpeed = Math.random() * 0.75 + 0.35;
                this.riseSpeed = Math.random() * 0.65 + 0.3;
                this.swayPhase = Math.random() * Math.PI * 2;
                this.swaySpeed = Math.random() * 0.02 + 0.008;
                this.angle = Math.random() * Math.PI * 2;
                this.spin = (Math.random() - 0.5) * 0.015;
                this.baseRadius = Math.random() * 1.9 + 1.3;
                this.seasonSize = Math.random() * 6 + 6;
                this.opacity = Math.random() * 0.45 + 0.3;
                this.isHero = Math.random() < 0.45;
                this.useSecondary = Math.random() < 0.38;
                this.tricolorIdx = Math.floor(Math.random() * 3);
            }

            update() {
                this.swayPhase += this.swaySpeed;
                this.angle += this.spin;

                if (currentSeason === 'christmas') {
                    this.x += Math.sin(this.swayPhase) * 0.45 + this.vx * 0.3;
                    this.y += this.fallSpeed;
                    if (this.y > height + 20) this.reset(false);
                    if (this.x < -20) this.x = width + 20;
                    if (this.x > width + 20) this.x = -20;
                } else if (currentSeason === 'valentine') {
                    this.x += Math.sin(this.swayPhase) * 0.4;
                    this.y -= this.riseSpeed;
                    this.angle = Math.sin(this.swayPhase) * 0.22;
                    if (this.y < -20) {
                        this.reset(false);
                        this.y = height + 20;
                    }
                } else if (currentSeason === 'halloween') {
                    this.x += Math.sin(this.swayPhase) * 0.35 + this.vx * 0.5;
                    this.y += this.isHero ? Math.cos(this.swayPhase) * 0.25 : -this.riseSpeed * 0.7;
                    this.angle = Math.sin(this.swayPhase) * 0.18;
                    if (this.y < -25) this.y = height + 25;
                    if (this.y > height + 25) this.y = -25;
                    if (this.x < -25) this.x = width + 25;
                    if (this.x > width + 25) this.x = -25;
                } else if (
                    currentSeason === 'newyear' ||
                    currentSeason === 'august20' ||
                    currentSeason === 'march15' ||
                    currentSeason === 'october23'
                ) {
                    this.x += Math.sin(this.swayPhase) * 0.32;
                    this.y -= this.riseSpeed * 0.8;
                    if (this.y < -20) {
                        this.reset(false);
                        this.y = height + 20;
                    }
                } else {
                    this.x += this.vx;
                    this.y += this.vy;
                    if (this.x < 0 || this.x > width) this.vx *= -1;
                    if (this.y < 0 || this.y > height) this.vy *= -1;
                }

                if (pointer.x !== null && pointer.y !== null) {
                    const dx = this.x - pointer.x;
                    const dy = this.y - pointer.y;
                    const distSq = dx * dx + dy * dy;
                    const maxRadiusSq = pointer.radius * pointer.radius;
                    if (distSq > 0 && distSq < maxRadiusSq) {
                        const dist = Math.sqrt(distSq);
                        const force = (pointer.radius - dist) / pointer.radius;
                        this.x += (dx / dist) * force * 2.2;
                        this.y += (dy / dist) * force * 2.2;
                    }
                }
            }

            draw() {
                if (currentSeason === 'march15' || currentSeason === 'october23') {
                    if (this.isHero) {
                        drawCockade(this.x, this.y, this.seasonSize * 0.78, this.opacity + 0.1);
                    } else {
                        const tricolor = ['239, 68, 68', '248, 250, 252', '52, 211, 153'];
                        drawGlowingDot(this.x, this.y, this.baseRadius, tricolor[this.tricolorIdx], this.opacity);
                    }
                    return;
                }

                if (currentSeason === 'christmas') {
                    if (this.isHero) {
                        drawSnowflake(this.x, this.y, this.seasonSize * 0.85, this.angle, this.opacity + 0.15);
                    } else {
                        drawGlowingDot(this.x, this.y, this.baseRadius, '235, 252, 246', this.opacity);
                    }
                    return;
                }

                if (currentSeason === 'valentine') {
                    if (this.isHero) {
                        drawHeart(this.x, this.y, this.seasonSize, this.angle, this.opacity + 0.15, this.useSecondary);
                    } else {
                        const rgb = this.useSecondary ? secondaryRgb : accentRgb;
                        drawGlowingDot(this.x, this.y, this.baseRadius, rgb, this.opacity);
                    }
                    return;
                }

                if (currentSeason === 'halloween') {
                    if (this.isHero) {
                        drawPumpkin(this.x, this.y, this.seasonSize * 1.15, this.angle, this.opacity + 0.2);
                    } else {
                        const rgb = this.useSecondary ? secondaryRgb : accentRgb;
                        drawGlowingDot(this.x, this.y, this.baseRadius * 1.1, rgb, this.opacity);
                    }
                    return;
                }

                if (currentSeason === 'newyear' || currentSeason === 'august20') {
                    const twinkle = 0.75 + 0.25 * Math.sin(this.swayPhase * 3);
                    if (this.isHero) {
                        drawStarburst(this.x, this.y, this.seasonSize * 0.9, this.angle, (this.opacity + 0.15) * twinkle, this.useSecondary);
                    } else {
                        const rgb = this.useSecondary ? secondaryRgb : accentRgb;
                        drawGlowingDot(this.x, this.y, this.baseRadius, rgb, this.opacity * twinkle);
                    }
                    return;
                }

                drawGlowingDot(this.x, this.y, this.baseRadius, accentRgb, this.opacity);
            }
        }

        function initParticles() {
            const isMobile = width < 768;
            const maxCount = isMobile ? 42 : 80;
            const minCount = isMobile ? 24 : 36;
            const count = Math.min(maxCount, Math.max(minCount, Math.floor((width * height) / 16000)));
            particles = Array.from({ length: count }, () => new Particle());
        }

        function drawConnections() {
            if (currentSeason !== 'default') return;

            const maxDist = width < 768 ? 115 : 145;
            const maxDistSq = maxDist * maxDist;
            ctx.lineWidth = 0.7;

            for (let i = 0; i < particles.length; i++) {
                const pi = particles[i];
                for (let j = i + 1; j < particles.length; j++) {
                    const pj = particles[j];
                    const dx = pi.x - pj.x;
                    const dy = pi.y - pj.y;
                    const distSq = dx * dx + dy * dy;

                    if (distSq < maxDistSq) {
                        const alpha = (1 - Math.sqrt(distSq) / maxDist) * 0.26;
                        ctx.beginPath();
                        ctx.moveTo(pi.x, pi.y);
                        ctx.lineTo(pj.x, pj.y);
                        ctx.strokeStyle = `rgba(${accentRgb}, ${alpha.toFixed(3)})`;
                        ctx.stroke();
                    }
                }
            }
        }

        function renderFrame(shouldUpdate) {
            ctx.clearRect(0, 0, width, height);
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                if (shouldUpdate) p.update();
                p.draw();
            }
            drawConnections();
        }

        function stopLoop() {
            if (animationFrameId !== null) {
                cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            }
        }

        function startLoop() {
            stopLoop();

            if (document.hidden) return;

            if (reducedMotionQuery.matches) {
                renderFrame(false);
                return;
            }

            const tick = () => {
                renderFrame(true);
                animationFrameId = requestAnimationFrame(tick);
            };
            animationFrameId = requestAnimationFrame(tick);
        }

        const handleResize = debounce(() => {
            resizeCanvas();
            initParticles();
            if (reducedMotionQuery.matches) {
                renderFrame(false);
            }
        }, 150);

        window.addEventListener('resize', handleResize);

        window.addEventListener('mousemove', (e) => {
            pointer.x = e.clientX;
            pointer.y = e.clientY;
        }, { passive: true });

        window.addEventListener('mouseleave', () => {
            pointer.x = null;
            pointer.y = null;
        });

        const handleTouch = (e) => {
            if (e.touches && e.touches.length > 0) {
                pointer.x = e.touches[0].clientX;
                pointer.y = e.touches[0].clientY;
            }
        };

        const clearTouch = () => {
            pointer.x = null;
            pointer.y = null;
        };

        window.addEventListener('touchstart', handleTouch, { passive: true });
        window.addEventListener('touchmove', handleTouch, { passive: true });
        window.addEventListener('touchend', clearTouch, { passive: true });
        window.addEventListener('touchcancel', clearTouch, { passive: true });

        window.addEventListener('seasonchange', () => {
            syncThemeColors();
            initParticles();
            if (reducedMotionQuery.matches) {
                renderFrame(false);
            }
        });

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                stopLoop();
            } else {
                startLoop();
            }
        });

        reducedMotionQuery.addEventListener('change', startLoop);

        resizeCanvas();
        syncThemeColors();
        initParticles();
        startLoop();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();