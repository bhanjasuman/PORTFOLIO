/* ========================================================================
   PARTICLE CONSTELLATION BACKGROUND
   Modern animated particle system with connections and mouse interaction
   ======================================================================== */

class ParticleNetwork {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'particle-canvas';
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: null, y: null, radius: 150 };
        this.animationId = null;

        // Configuration
        this.config = {
            particleCount: 80,
            particleMinSize: 1,
            particleMaxSize: 3,
            particleSpeed: 0.3,
            connectionDistance: 150,
            mouseConnectionDistance: 200,
            colors: ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#06b6d4'],
            backgroundColor: 'transparent'
        };

        this.init();
    }

    init() {
        // Style canvas
        this.canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: -1;
        `;

        // Insert canvas as first child of body
        document.body.insertBefore(this.canvas, document.body.firstChild);

        // Set initial size
        this.resize();

        // Create particles
        this.createParticles();

        // Event listeners
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        window.addEventListener('mouseout', () => this.handleMouseOut());

        // Start animation
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;

        // Recreate particles on significant resize
        if (this.particles.length > 0) {
            this.particles.forEach(p => {
                if (p.x > this.canvas.width) p.x = Math.random() * this.canvas.width;
                if (p.y > this.canvas.height) p.y = Math.random() * this.canvas.height;
            });
        }
    }

    createParticles() {
        this.particles = [];

        for (let i = 0; i < this.config.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * this.config.particleSpeed,
                vy: (Math.random() - 0.5) * this.config.particleSpeed,
                size: Math.random() * (this.config.particleMaxSize - this.config.particleMinSize) + this.config.particleMinSize,
                color: this.config.colors[Math.floor(Math.random() * this.config.colors.length)],
                alpha: Math.random() * 0.5 + 0.3,
                pulseSpeed: Math.random() * 0.02 + 0.01,
                pulseDirection: 1
            });
        }
    }

    handleMouseMove(e) {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
    }

    handleMouseOut() {
        this.mouse.x = null;
        this.mouse.y = null;
    }

    drawParticle(particle) {
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        this.ctx.fillStyle = particle.color;
        this.ctx.globalAlpha = particle.alpha;
        this.ctx.fill();
        this.ctx.globalAlpha = 1;

        // Glow effect
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = particle.color;
    }

    drawConnections() {
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < this.config.connectionDistance) {
                    const opacity = (1 - distance / this.config.connectionDistance) * 0.3;

                    // Create gradient line
                    const gradient = this.ctx.createLinearGradient(
                        this.particles[i].x, this.particles[i].y,
                        this.particles[j].x, this.particles[j].y
                    );
                    gradient.addColorStop(0, this.particles[i].color);
                    gradient.addColorStop(1, this.particles[j].color);

                    this.ctx.beginPath();
                    this.ctx.strokeStyle = gradient;
                    this.ctx.globalAlpha = opacity;
                    this.ctx.lineWidth = 1;
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.stroke();
                    this.ctx.globalAlpha = 1;
                }
            }
        }
    }

    drawMouseConnections() {
        if (this.mouse.x === null || this.mouse.y === null) return;

        this.particles.forEach(particle => {
            const dx = particle.x - this.mouse.x;
            const dy = particle.y - this.mouse.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < this.config.mouseConnectionDistance) {
                const opacity = (1 - distance / this.config.mouseConnectionDistance) * 0.6;

                this.ctx.beginPath();
                this.ctx.strokeStyle = particle.color;
                this.ctx.globalAlpha = opacity;
                this.ctx.lineWidth = 1.5;
                this.ctx.moveTo(particle.x, particle.y);
                this.ctx.lineTo(this.mouse.x, this.mouse.y);
                this.ctx.stroke();
                this.ctx.globalAlpha = 1;
            }
        });
    }

    updateParticles() {
        this.particles.forEach(particle => {
            // Move particle
            particle.x += particle.vx;
            particle.y += particle.vy;

            // Pulse effect
            particle.alpha += particle.pulseSpeed * particle.pulseDirection;
            if (particle.alpha >= 0.8 || particle.alpha <= 0.2) {
                particle.pulseDirection *= -1;
            }

            // Boundary check with smooth wrap
            if (particle.x < -10) particle.x = this.canvas.width + 10;
            if (particle.x > this.canvas.width + 10) particle.x = -10;
            if (particle.y < -10) particle.y = this.canvas.height + 10;
            if (particle.y > this.canvas.height + 10) particle.y = -10;

            // Mouse interaction - push particles away
            if (this.mouse.x !== null && this.mouse.y !== null) {
                const dx = particle.x - this.mouse.x;
                const dy = particle.y - this.mouse.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < this.mouse.radius) {
                    const force = (this.mouse.radius - distance) / this.mouse.radius;
                    const angle = Math.atan2(dy, dx);
                    particle.x += Math.cos(angle) * force * 2;
                    particle.y += Math.sin(angle) * force * 2;
                }
            }
        });
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw connections first (behind particles)
        this.ctx.shadowBlur = 0;
        this.drawConnections();
        this.drawMouseConnections();

        // Draw particles
        this.ctx.shadowBlur = 15;
        this.particles.forEach(particle => this.drawParticle(particle));
        this.ctx.shadowBlur = 0;

        // Update positions
        this.updateParticles();

        // Continue animation
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        this.canvas.remove();
    }
}

/* ========================================================================
   GEOMETRIC SHAPES - Floating 3D-like shapes
   ======================================================================== */

class GeometricShapes {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'shapes-canvas';
        this.ctx = this.canvas.getContext('2d');
        this.shapes = [];
        this.time = 0;

        this.init();
    }

    init() {
        this.canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: -2;
            opacity: 0.4;
        `;

        document.body.insertBefore(this.canvas, document.body.firstChild);
        this.resize();
        this.createShapes();

        window.addEventListener('resize', () => this.resize());
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createShapes() {
        const shapeTypes = ['triangle', 'square', 'pentagon', 'hexagon', 'ring'];

        for (let i = 0; i < 15; i++) {
            this.shapes.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 60 + 30,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.02,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                type: shapeTypes[Math.floor(Math.random() * shapeTypes.length)],
                color: `hsla(${260 + Math.random() * 60}, 70%, 60%, ${Math.random() * 0.15 + 0.05})`,
                strokeColor: `hsla(${260 + Math.random() * 60}, 70%, 60%, ${Math.random() * 0.3 + 0.1})`
            });
        }
    }

    drawShape(shape) {
        this.ctx.save();
        this.ctx.translate(shape.x, shape.y);
        this.ctx.rotate(shape.rotation);

        this.ctx.beginPath();

        switch (shape.type) {
            case 'triangle':
                this.drawPolygon(3, shape.size);
                break;
            case 'square':
                this.drawPolygon(4, shape.size);
                break;
            case 'pentagon':
                this.drawPolygon(5, shape.size);
                break;
            case 'hexagon':
                this.drawPolygon(6, shape.size);
                break;
            case 'ring':
                this.ctx.arc(0, 0, shape.size, 0, Math.PI * 2);
                break;
        }

        this.ctx.strokeStyle = shape.strokeColor;
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        this.ctx.fillStyle = shape.color;
        if (shape.type !== 'ring') {
            this.ctx.fill();
        }

        this.ctx.restore();
    }

    drawPolygon(sides, size) {
        for (let i = 0; i < sides; i++) {
            const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
            const x = Math.cos(angle) * size;
            const y = Math.sin(angle) * size;

            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }
        this.ctx.closePath();
    }

    updateShapes() {
        this.shapes.forEach(shape => {
            shape.x += shape.vx;
            shape.y += shape.vy;
            shape.rotation += shape.rotationSpeed;

            // Wrap around
            if (shape.x < -shape.size) shape.x = this.canvas.width + shape.size;
            if (shape.x > this.canvas.width + shape.size) shape.x = -shape.size;
            if (shape.y < -shape.size) shape.y = this.canvas.height + shape.size;
            if (shape.y > this.canvas.height + shape.size) shape.y = -shape.size;
        });
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.shapes.forEach(shape => this.drawShape(shape));
        this.updateShapes();
        this.time += 0.01;

        requestAnimationFrame(() => this.animate());
    }
}

/* ========================================================================
   INITIALIZATION
   ======================================================================== */

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
    // Initialize particle network
    const particles = new ParticleNetwork();

    // Initialize geometric shapes
    const shapes = new GeometricShapes();

    // Optional: Add mouse trail effect
    createMouseTrail();
});

/* ========================================================================
   MOUSE TRAIL EFFECT
   ======================================================================== */

function createMouseTrail() {
    const trail = [];
    const trailLength = 20;

    const trailCanvas = document.createElement('canvas');
    trailCanvas.id = 'trail-canvas';
    trailCanvas.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 999;
    `;
    document.body.appendChild(trailCanvas);

    const ctx = trailCanvas.getContext('2d');

    function resize() {
        trailCanvas.width = window.innerWidth;
        trailCanvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    let mouseX = 0, mouseY = 0;
    let isMoving = false;
    let timeout;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        isMoving = true;

        clearTimeout(timeout);
        timeout = setTimeout(() => {
            isMoving = false;
        }, 100);
    });

    function animate() {
        ctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);

        // Add new point
        if (isMoving) {
            trail.push({
                x: mouseX,
                y: mouseY,
                alpha: 1
            });
        }

        // Keep trail at max length
        while (trail.length > trailLength) {
            trail.shift();
        }

        // Draw trail
        if (trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(trail[0].x, trail[0].y);

            for (let i = 1; i < trail.length; i++) {
                const point = trail[i];
                ctx.lineTo(point.x, point.y);
            }

            const gradient = ctx.createLinearGradient(
                trail[0].x, trail[0].y,
                trail[trail.length - 1].x, trail[trail.length - 1].y
            );
            gradient.addColorStop(0, 'rgba(139, 92, 246, 0)');
            gradient.addColorStop(1, 'rgba(139, 92, 246, 0.5)');

            ctx.strokeStyle = gradient;
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke();

            // Draw glow at cursor
            if (trail.length > 0) {
                const lastPoint = trail[trail.length - 1];
                const glow = ctx.createRadialGradient(
                    lastPoint.x, lastPoint.y, 0,
                    lastPoint.x, lastPoint.y, 30
                );
                glow.addColorStop(0, 'rgba(139, 92, 246, 0.3)');
                glow.addColorStop(1, 'rgba(139, 92, 246, 0)');

                ctx.beginPath();
                ctx.arc(lastPoint.x, lastPoint.y, 30, 0, Math.PI * 2);
                ctx.fillStyle = glow;
                ctx.fill();
            }
        }

        // Fade out trail points
        trail.forEach(point => {
            point.alpha -= 0.05;
        });

        requestAnimationFrame(animate);
    }

    animate();
}
