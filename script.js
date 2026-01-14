/**
 * YoForex Gold - Premium Landing Page
 * Interactive Trading Chart Background & Animations
 */

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
    initTradingChart();
    initParticles();
    initInteractiveEffects();
});

/**
 * Initialize Candlestick Trading Chart Background
 */
function initTradingChart() {
    const canvas = document.getElementById('tradingChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationId;

    // Set canvas size
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Candlestick data generator
    class Candlestick {
        constructor(x, baseY, width) {
            this.x = x;
            this.baseY = baseY;
            this.width = width;
            this.regenerate();
        }

        regenerate() {
            const volatility = Math.random() * 80 + 40;
            this.open = this.baseY + (Math.random() - 0.5) * volatility;
            this.close = this.baseY + (Math.random() - 0.5) * volatility;
            this.high = Math.min(this.open, this.close) - Math.random() * 30;
            this.low = Math.max(this.open, this.close) + Math.random() * 30;
            this.bullish = this.close < this.open;
            this.alpha = Math.random() * 0.3 + 0.1;
        }

        draw(ctx) {
            // Wick
            ctx.strokeStyle = this.bullish 
                ? `rgba(34, 197, 94, ${this.alpha})` 
                : `rgba(239, 68, 68, ${this.alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(this.x + this.width / 2, this.high);
            ctx.lineTo(this.x + this.width / 2, this.low);
            ctx.stroke();

            // Body
            ctx.fillStyle = this.bullish 
                ? `rgba(34, 197, 94, ${this.alpha + 0.1})` 
                : `rgba(239, 68, 68, ${this.alpha + 0.1})`;
            const bodyTop = Math.min(this.open, this.close);
            const bodyHeight = Math.abs(this.close - this.open);
            ctx.fillRect(this.x, bodyTop, this.width, Math.max(bodyHeight, 2));
        }

        update() {
            this.x -= 0.3;
            if (this.x + this.width < 0) {
                this.x = canvas.width + Math.random() * 50;
                this.regenerate();
            }
        }
    }

    // Grid lines
    function drawGrid() {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
        ctx.lineWidth = 1;

        // Horizontal lines
        const hSpacing = canvas.height / 10;
        for (let y = 0; y < canvas.height; y += hSpacing) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }

        // Vertical lines
        const vSpacing = canvas.width / 15;
        for (let x = 0; x < canvas.width; x += vSpacing) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
    }

    // Price line (moving average style)
    let pricePoints = [];
    const maxPoints = 100;
    let priceY = canvas.height / 2;

    function updatePriceLine() {
        priceY += (Math.random() - 0.5) * 8;
        priceY = Math.max(100, Math.min(canvas.height - 100, priceY));
        
        pricePoints.push({ x: canvas.width, y: priceY });
        
        // Move points left
        pricePoints = pricePoints.map(p => ({ x: p.x - 1, y: p.y }))
            .filter(p => p.x > -10);
        
        if (pricePoints.length > maxPoints) {
            pricePoints.shift();
        }
    }

    function drawPriceLine() {
        if (pricePoints.length < 2) return;

        // Glow effect
        ctx.shadowColor = 'rgba(212, 175, 55, 0.5)';
        ctx.shadowBlur = 10;
        
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pricePoints[0].x, pricePoints[0].y);
        
        for (let i = 1; i < pricePoints.length; i++) {
            const xc = (pricePoints[i].x + pricePoints[i - 1].x) / 2;
            const yc = (pricePoints[i].y + pricePoints[i - 1].y) / 2;
            ctx.quadraticCurveTo(pricePoints[i - 1].x, pricePoints[i - 1].y, xc, yc);
        }
        ctx.stroke();
        
        ctx.shadowBlur = 0;
    }

    // Create candlesticks
    const candlesticks = [];
    const candleWidth = 12;
    const candleSpacing = 25;
    for (let x = 0; x < canvas.width + 100; x += candleSpacing) {
        candlesticks.push(new Candlestick(
            x, 
            canvas.height / 2 + (Math.random() - 0.5) * 200,
            candleWidth
        ));
    }

    // Percentage indicator animation
    let percentValue = 5.2;
    let percentDirection = 1;

    function drawPercentageIndicator() {
        percentValue += percentDirection * 0.01;
        if (percentValue > 8 || percentValue < 2) percentDirection *= -1;

        const text = `+${percentValue.toFixed(1)}%`;
        ctx.font = 'bold 16px Inter';
        ctx.fillStyle = 'rgba(34, 197, 94, 0.4)';
        ctx.textAlign = 'right';
        ctx.fillText(text, canvas.width - 20, canvas.height - 30);
    }

    // Animation loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        drawGrid();
        
        candlesticks.forEach(candle => {
            candle.update();
            candle.draw(ctx);
        });

        updatePriceLine();
        drawPriceLine();
        drawPercentageIndicator();
        
        animationId = requestAnimationFrame(animate);
    }

    animate();

    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        cancelAnimationFrame(animationId);
    });
}

/**
 * Initialize Floating Particles
 */
function initParticles() {
    const container = document.getElementById('particles');
    if (!container) return;

    const particleCount = 20;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Random positioning
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 8 + 's';
        particle.style.animationDuration = (Math.random() * 4 + 6) + 's';
        
        // Random colors (gold variations)
        const colors = [
            'rgba(212, 175, 55, 0.6)',
            'rgba(244, 208, 63, 0.6)',
            'rgba(0, 136, 204, 0.4)',
            'rgba(0, 255, 136, 0.3)'
        ];
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        particle.style.width = (Math.random() * 3 + 2) + 'px';
        particle.style.height = particle.style.width;
        particle.style.boxShadow = `0 0 ${Math.random() * 10 + 5}px currentColor`;
        
        container.appendChild(particle);
    }
}

/**
 * Initialize Interactive Effects
 */
function initInteractiveEffects() {
    // Button ripple effect
    const ctaButton = document.querySelector('.cta-button');
    if (ctaButton) {
        ctaButton.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const ripple = document.createElement('span');
            ripple.style.cssText = `
                position: absolute;
                background: rgba(255, 255, 255, 0.4);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s linear;
                pointer-events: none;
                left: ${x}px;
                top: ${y}px;
                width: 10px;
                height: 10px;
                margin-left: -5px;
                margin-top: -5px;
            `;
            
            this.appendChild(ripple);
            
            ripple.addEventListener('animationend', () => ripple.remove());
        });
    }

    // Add ripple keyframes
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to {
                transform: scale(30);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

    // Service items hover sound effect (visual feedback)
    const serviceItems = document.querySelectorAll('.services-list li');
    serviceItems.forEach((item, index) => {
        item.style.transitionDelay = `${index * 0.05}s`;
    });

    // Logo interaction
    const logo = document.querySelector('.logo');
    if (logo) {
        logo.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.1) rotate(5deg)';
        });
        logo.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1) rotate(0deg)';
        });
        logo.style.transition = 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
    }

    // Smooth scroll for any anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Intersection Observer for reveal animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.services-list li').forEach(item => {
        observer.observe(item);
    });
}

// Console branding
console.log(
    '%c YoForex Gold %c Premium Trading Services ',
    'background: linear-gradient(135deg, #d4af37, #f4d03f); color: #000; font-weight: bold; padding: 5px 10px; border-radius: 3px 0 0 3px;',
    'background: #0a0e17; color: #d4af37; padding: 5px 10px; border-radius: 0 3px 3px 0;'
);
