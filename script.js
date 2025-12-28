/* ========================================
   B1ACB1RD Corp - Smooth Scroll JS
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
    initBirds();
    initCursor();
    initCounters();
    initReveal();
    initSmoothScroll();
});

/* ========================================
   Flying Birds Animation
   ======================================== */
function initBirds() {
    const canvas = document.getElementById('birds-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let birds = [];

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    // Geometric bird shape
    const birdShape = [
        { x: 0, y: 0 },
        { x: -25, y: -4 },
        { x: 20, y: -2 },
        { x: 30, y: 0 },
        { x: 35, y: -4 },
        { x: -8, y: -6 },
        { x: -20, y: -20 },
        { x: -12, y: -28 },
        { x: -8, y: 6 },
        { x: -20, y: 20 },
        { x: -12, y: 28 },
        { x: -30, y: -6 },
        { x: -38, y: -4 },
        { x: -30, y: 6 },
        { x: -38, y: 4 },
    ];

    const birdConnections = [
        [0, 1], [0, 2], [2, 3], [3, 4],
        [0, 5], [5, 6], [6, 7],
        [0, 8], [8, 9], [9, 10],
        [1, 11], [11, 12], [1, 13], [13, 14],
        [5, 8], [1, 5], [1, 8],
        [11, 13], [12, 14],
    ];

    class Bird {
        constructor(x, y, scale, speed) {
            this.x = x;
            this.y = y;
            this.baseY = y;
            this.scale = scale;
            this.speed = speed;
            this.wingPhase = Math.random() * Math.PI * 2;
            this.wingSpeed = 0.08 + Math.random() * 0.04;
            this.floatPhase = Math.random() * Math.PI * 2;
            this.floatSpeed = 0.015 + Math.random() * 0.01;
            this.opacity = 0.3 + Math.random() * 0.3;
        }

        update() {
            this.x += this.speed;
            this.wingPhase += this.wingSpeed;
            this.floatPhase += this.floatSpeed;

            // Gentle float
            this.y = this.baseY + Math.sin(this.floatPhase) * 20;

            // Wrap around
            if (this.x > canvas.width + 80) {
                this.x = -80;
                this.baseY = Math.random() * canvas.height * 0.6 + canvas.height * 0.2;
                this.y = this.baseY;
            }
        }

        getPoints() {
            const wingFlap = Math.sin(this.wingPhase);

            return birdShape.map((p, i) => {
                let y = p.y;
                if (i >= 5 && i <= 7) y = p.y * (0.4 + wingFlap * 0.6);
                if (i >= 8 && i <= 10) y = p.y * (0.4 - wingFlap * 0.6);

                return {
                    x: this.x + p.x * this.scale,
                    y: this.y + y * this.scale
                };
            });
        }

        draw() {
            const points = this.getPoints();

            // Lines
            ctx.strokeStyle = `rgba(255, 255, 255, ${this.opacity * 0.4})`;
            ctx.lineWidth = 1;

            birdConnections.forEach(([i, j]) => {
                ctx.beginPath();
                ctx.moveTo(points[i].x, points[i].y);
                ctx.lineTo(points[j].x, points[j].y);
                ctx.stroke();
            });

            // Dots
            points.forEach(p => {
                ctx.beginPath();
                ctx.arc(p.x, p.y, 2 * this.scale, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
                ctx.fill();
            });
        }
    }

    function init() {
        resize();
        birds = [];

        const numBirds = 5;
        for (let i = 0; i < numBirds; i++) {
            const x = (canvas.width / numBirds) * i + Math.random() * 150;
            const y = Math.random() * canvas.height * 0.5 + canvas.height * 0.25;
            const scale = 0.5 + Math.random() * 0.4;
            const speed = 0.5 + Math.random() * 0.4;
            birds.push(new Bird(x, y, scale, speed));
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        birds.forEach(bird => {
            bird.update();
            bird.draw();
        });

        requestAnimationFrame(animate);
    }

    window.addEventListener('resize', init);
    init();
    animate();
}

/* ========================================
   Cursor Glow
   ======================================== */
function initCursor() {
    const cursor = document.querySelector('.cursor-glow');
    if (!cursor) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = mouseX;
    let cursorY = mouseY;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function animate() {
        cursorX += (mouseX - cursorX) * 0.08;
        cursorY += (mouseY - cursorY) * 0.08;

        cursor.style.left = cursorX + 'px';
        cursor.style.top = cursorY + 'px';

        requestAnimationFrame(animate);
    }

    animate();
}

/* ========================================
   Animated Counters
   ======================================== */
function initCounters() {
    const counters = document.querySelectorAll('.stat-num[data-count]');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateNumber(entry.target, parseInt(entry.target.dataset.count));
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
}

function animateNumber(el, target) {
    const duration = 2000;
    const start = performance.now();

    function update(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);

        el.textContent = Math.floor(target * eased);

        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            el.textContent = target;
        }
    }

    requestAnimationFrame(update);
}

/* ========================================
   Scroll Reveal
   ======================================== */
function initReveal() {
    const elements = document.querySelectorAll('.section-label, .section-title, .vision-left, .vision-right, .expertise-card, .join-content, .contact-card');

    elements.forEach(el => el.classList.add('reveal'));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1, rootMargin: '-50px' });

    elements.forEach(el => observer.observe(el));
}

/* ========================================
   Smooth Scroll for Nav Links
   ======================================== */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href === '#') return;

            e.preventDefault();
            const target = document.querySelector(href);

            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}
