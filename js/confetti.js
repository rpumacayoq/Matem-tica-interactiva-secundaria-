// Módulo para efectos visuales de celebración (Confeti en Canvas)
export class ConfettiEffect {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.active = false;
        this.colors = [
            '#FF2E93', '#FF8E53', '#FFEA00', '#00FF87', 
            '#00F0FF', '#7000FF', '#FF00F5', '#00FFA3'
        ];
    }

    resize() {
        this.canvas.width = this.canvas.parentElement.clientWidth;
        this.canvas.height = this.canvas.parentElement.clientHeight;
    }

    start() {
        this.resize();
        this.particles = [];
        const count = 100;
        
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: this.canvas.width / 2 + (Math.random() - 0.5) * 50,
                y: this.canvas.height / 2 + (Math.random() - 0.5) * 50,
                radius: Math.random() * 5 + 4,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                vx: (Math.random() - 0.5) * 15,
                vy: (Math.random() - 1.2) * 15 - 5,
                gravity: 0.4,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10,
                opacity: 1,
                decay: Math.random() * 0.015 + 0.01
            });
        }

        if (!this.active) {
            this.active = true;
            this.animate();
        }
    }

    animate() {
        if (!this.active) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        let liveParticles = 0;
        this.particles.forEach((p) => {
            if (p.opacity > 0) {
                liveParticles++;
                
                // Aplicar física
                p.x += p.vx;
                p.y += p.vy;
                p.vy += p.gravity;
                p.vx *= 0.98; // fricción de aire
                p.rotation += p.rotationSpeed;
                p.opacity -= p.decay;

                // Dibujar partícula
                this.ctx.save();
                this.ctx.translate(p.x, p.y);
                this.ctx.rotate((p.rotation * Math.PI) / 180);
                this.ctx.globalAlpha = Math.max(0, p.opacity);
                this.ctx.fillStyle = p.color;

                // Forma de rectángulo/confeti
                this.ctx.fillRect(-p.radius, -p.radius / 2, p.radius * 2, p.radius);
                this.ctx.restore();
            }
        });

        if (liveParticles === 0) {
            this.active = false;
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        } else {
            requestAnimationFrame(() => this.animate());
        }
    }
}
