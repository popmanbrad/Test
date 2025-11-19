import type { System, Scene, Particle, ParticleEmitter } from '@shared';

export interface ParticleConfig {
    x: number;
    y: number;
    vx?: number;
    vy?: number;
    size?: number;
    color?: string;
    life?: number;
    decay?: number;
    friction?: number;
    sizeDecay?: number;
}

export interface Emitter {
    update: (deltaTime: number, particleSystem: ParticleSystem) => void;
}

export class ParticleSystem implements System {
    name = 'particleSystem';
    private particles: Particle[] = [];
    private emitters: Emitter[] = [];
    
    init(scene: Scene): void {
        // Initialize particle system
    }
    
    update(deltaTime: number, scene: Scene): void {
        // Update emitters
        for (const emitter of this.emitters) {
            emitter.update(deltaTime, this);
        }
        
        // Update particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            // Update position
            particle.x += particle.vx * deltaTime / 1000;
            particle.y += particle.vy * deltaTime / 1000;
            
            // Update life
            particle.life -= deltaTime / 1000;
            
            // Remove dead particles
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    render(ctx: CanvasRenderingContext2D, scene: Scene, alpha: number): void {
        for (const particle of this.particles) {
            ctx.save();
            ctx.globalAlpha = (particle.life / particle.maxLife) * alpha;
            ctx.fillStyle = particle.color;
            ctx.fillRect(
                particle.x - particle.size / 2,
                particle.y - particle.size / 2,
                particle.size,
                particle.size
            );
            ctx.restore();
        }
    }
    
    emit(config: ParticleConfig): void {
        const particle: Particle = {
            x: config.x,
            y: config.y,
            vx: config.vx || 0,
            vy: config.vy || 0,
            life: config.life || 1,
            maxLife: config.life || 1,
            size: config.size || 4,
            color: config.color || 'rgba(255, 255, 255, 0.8)'
        };
        
        this.particles.push(particle);
    }
    
    addEmitter(emitter: Emitter): void {
        this.emitters.push(emitter);
    }
    
    removeEmitter(emitter: Emitter): void {
        const index = this.emitters.indexOf(emitter);
        if (index > -1) {
            this.emitters.splice(index, 1);
        }
    }
    
    getParticleCount(): number {
        return this.particles.length;
    }
    
    clear(): void {
        this.particles = [];
        this.emitters = [];
    }
}