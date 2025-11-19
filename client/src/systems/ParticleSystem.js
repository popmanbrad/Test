export class ParticleSystem {
    constructor() {
        this.particles = [];
        this.maxParticles = 1000;
        this.emitters = [];
    }
    
    init(scene) {
        this.scene = scene;
    }
    
    update(deltaTime, scene) {
        const dt = deltaTime / 1000; // Convert to seconds
        
        // Update emitters
        for (const emitter of this.emitters) {
            emitter.update(dt, this);
        }
        
        // Update particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            // Update particle physics
            particle.x += particle.vx * dt;
            particle.y += particle.vy * dt;
            particle.life -= particle.decay * dt;
            
            // Apply gravity if enabled
            if (particle.gravity) {
                particle.vy += particle.gravity * dt;
            }
            
            // Apply friction
            particle.vx *= particle.friction;
            particle.vy *= particle.friction;
            
            // Update size
            if (particle.sizeDecay) {
                particle.size *= (1 - particle.sizeDecay * dt);
            }
            
            // Remove dead particles
            if (particle.life <= 0 || particle.size <= 0) {
                this.particles.splice(i, 1);
            }
        }
        
        // Limit particle count
        if (this.particles.length > this.maxParticles) {
            this.particles.splice(0, this.particles.length - this.maxParticles);
        }
    }
    
    render(ctx, assetLoader, scene, alpha) {
        for (const particle of this.particles) {
            ctx.save();
            
            // Set particle color with alpha
            const alpha = particle.life;
            ctx.fillStyle = particle.color.replace('rgb', 'rgba').replace(')', `, ${alpha})`);
            ctx.globalAlpha = alpha;
            
            // Draw particle
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
    }
    
    emit(config) {
        const particle = {
            x: config.x || 0,
            y: config.y || 0,
            vx: config.vx || 0,
            vy: config.vy || 0,
            size: config.size || 5,
            color: config.color || 'rgb(255, 255, 255)',
            life: config.life || 1,
            decay: config.decay || 1,
            gravity: config.gravity || 0,
            friction: config.friction || 0.98,
            sizeDecay: config.sizeDecay || 0
        };
        
        this.particles.push(particle);
        return particle;
    }
    
    emitBurst(config, count) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
            const speed = config.speed || 100;
            
            this.emit({
                x: config.x,
                y: config.y,
                vx: Math.cos(angle) * speed * (0.5 + Math.random() * 0.5),
                vy: Math.sin(angle) * speed * (0.5 + Math.random() * 0.5),
                size: config.size || 3,
                color: config.color || 'rgb(255, 200, 100)',
                life: config.life || 1,
                decay: config.decay || 0.5,
                gravity: config.gravity,
                friction: config.friction || 0.95,
                sizeDecay: config.sizeDecay || 0.1
            });
        }
    }
    
    addEmitter(emitter) {
        this.emitters.push(emitter);
    }
    
    removeEmitter(emitter) {
        const index = this.emitters.indexOf(emitter);
        if (index > -1) {
            this.emitters.splice(index, 1);
        }
    }
    
    clear() {
        this.particles = [];
        this.emitters = [];
    }
    
    getParticleCount() {
        return this.particles.length;
    }
}

// Particle Emitter class
export class ParticleEmitter {
    constructor(config) {
        this.x = config.x || 0;
        this.y = config.y || 0;
        this.rate = config.rate || 10; // particles per second
        this.particleConfig = config.particleConfig || {};
        this.timer = 0;
        this.active = true;
        this.duration = config.duration || -1; // -1 for infinite
        this.age = 0;
    }
    
    update(dt, particleSystem) {
        if (!this.active) return;
        
        this.age += dt;
        
        // Check if emitter should stop
        if (this.duration > 0 && this.age >= this.duration) {
            this.active = false;
            return;
        }
        
        // Emit particles
        this.timer += dt;
        const interval = 1 / this.rate;
        
        while (this.timer >= interval) {
            particleSystem.emit({
                x: this.x + (Math.random() - 0.5) * (this.particleConfig.spread || 0),
                y: this.y + (Math.random() - 0.5) * (this.particleConfig.spread || 0),
                ...this.particleConfig
            });
            
            this.timer -= interval;
        }
    }
    
    setPosition(x, y) {
        this.x = x;
        this.y = y;
    }
    
    start() {
        this.active = true;
        this.age = 0;
        this.timer = 0;
    }
    
    stop() {
        this.active = false;
    }
}