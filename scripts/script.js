(function updateYear() {
    const startYear = 2022;
    const currentYear = new Date().getFullYear();
    const yearEl = document.getElementById("year-range");
    if (yearEl) {
        yearEl.textContent = startYear === currentYear ? startYear : `${startYear}-${currentYear}`;
    }
})();

(function setupProjects() {
    const btn = document.getElementById("toggleProjects");
    const section = document.getElementById("projects");
    if (!btn || !section) return;

    let isAnimating = false;
    const cards = Array.from(document.querySelectorAll(".project-card"));

    const setButtonState = (disabled) => {
        btn.disabled = disabled;
        if (disabled) {
            btn.style.opacity = "0.7";
        } else {
            btn.style.opacity = "1";
        }
    };

    const openProjects = () => {
        if (isAnimating) return;
        isAnimating = true;
        setButtonState(true);
        
        section.style.display = "block";
        section.style.opacity = "0";
        section.style.transform = "translateY(20px) scale(0.98)";
        section.style.transition = "opacity 0.5s ease, transform 0.5s ease";
        
        void section.offsetHeight;
        
        requestAnimationFrame(() => {
            section.style.opacity = "1";
            section.style.transform = "translateY(0) scale(1)";
        });
        
        section.setAttribute("aria-hidden", "false");
        btn.setAttribute("aria-expanded", "true");
        
        cards.forEach((card, idx) => {
            setTimeout(() => {
                card.classList.add("show");
                if (idx === cards.length - 1) {
                    setTimeout(() => {
                        isAnimating = false;
                        setButtonState(false);
                    }, 300);
                }
            }, idx * 100);
        });
        
        setTimeout(() => {
            section.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 200);
    };

    const closeProjects = () => {
        if (isAnimating) return;
        isAnimating = true;
        setButtonState(true);
        
        const reversedCards = [...cards].reverse();
        reversedCards.forEach((card, idx) => {
            setTimeout(() => {
                card.classList.remove("show");
                if (idx === reversedCards.length - 1) {
                    setTimeout(() => {
                        section.style.transition = "opacity 0.4s ease, transform 0.4s ease, max-height 0.4s ease, margin 0.4s ease";
                        section.style.opacity = "0";
                        section.style.transform = "translateY(20px) scale(0.96)";
                        section.style.maxHeight = "0";
                        section.style.margin = "0";
                        section.style.overflow = "hidden";
                        
                        section.setAttribute("aria-hidden", "true");
                        btn.setAttribute("aria-expanded", "false");
                        
                        setTimeout(() => {
                            section.style.display = "none";
                            section.style.maxHeight = "";
                            section.style.margin = "";
                            section.style.overflow = "";
                            section.style.opacity = "";
                            section.style.transform = "";
                            section.style.transition = "";
                            isAnimating = false;
                            setButtonState(false);
                        }, 400);
                    }, 150);
                }
            }, idx * 70);
        });
        
        if (cards.length === 0) {
            section.style.transition = "opacity 0.4s ease, transform 0.4s ease, max-height 0.4s ease";
            section.style.opacity = "0";
            section.style.transform = "translateY(20px) scale(0.96)";
            section.style.maxHeight = "0";
            section.style.overflow = "hidden";
            
            section.setAttribute("aria-hidden", "true");
            btn.setAttribute("aria-expanded", "false");
            
            setTimeout(() => {
                section.style.display = "none";
                section.style.maxHeight = "";
                section.style.overflow = "";
                section.style.opacity = "";
                section.style.transform = "";
                section.style.transition = "";
                isAnimating = false;
                setButtonState(false);
            }, 400);
        }
    };

    btn.addEventListener("click", () => {
        if (section.classList.contains("visible") || section.style.display === "block") {
            closeProjects();
        } else {
            openProjects();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && (section.classList.contains("visible") || section.style.display === "block")) {
            closeProjects();
        }
    });
    
    cards.forEach(card => card.setAttribute("tabindex", "0"));
})();

(function setupParticles() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    const mouse = { x: null, y: null, radius: 150 };

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.radius = Math.random() * 2 + 1;
            this.opacity = Math.random() * 0.5 + 0.2;
        }
        
        update() {
            this.x += this.vx;
            this.y += this.vy;
            
            if (mouse.x !== null && mouse.y !== null) {
                const dx = this.x - mouse.x;
                const dy = this.y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouse.radius) {
                    const force = (mouse.radius - dist) / mouse.radius;
                    this.x += (dx / dist) * force * 2;
                    this.y += (dy / dist) * force * 2;
                }
            }
            
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 229, 255, ${this.opacity})`;
            ctx.fill();
            
            ctx.shadowColor = 'rgba(0, 229, 255, 0.1)';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }

    const particleCount = Math.min(100, Math.floor(window.innerWidth / 15));
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    function drawLines() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const maxDist = 150;
                if (dist < maxDist) {
                    const opacity = (1 - dist / maxDist) * 0.25;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(0, 229, 255, ${opacity})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        drawLines();
        requestAnimationFrame(animate);
    }

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });
    
    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    window.addEventListener('touchmove', (e) => {
        const touch = e.touches[0];
        if (touch) {
            mouse.x = touch.clientX;
            mouse.y = touch.clientY;
        }
    });
    
    window.addEventListener('touchend', () => {
        mouse.x = null;
        mouse.y = null;
    });

    animate();
})();

(function setupScrollTop() {
    const btn = document.getElementById('scrollTop');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            btn.classList.add('visible');
        } else {
            btn.classList.remove('visible');
        }
    });

    btn.addEventListener('click', () => {
        window.scrollTo({ 
            top: 0, 
            behavior: 'smooth' 
        });
    });
})();