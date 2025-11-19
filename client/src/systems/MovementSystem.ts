import type { System, Scene } from '@shared';

export interface WorldBounds {
    left: number;
    top: number;
    right: number;
    bottom: number;
}

export class MovementSystem implements System {
    name = 'movementSystem';
    private scene: Scene | null = null;
    private worldBounds: WorldBounds | null = null;
    
    init(scene: Scene): void {
        this.scene = scene;
    }
    
    update(deltaTime: number, scene: Scene): void {
        const entities = scene.queryComponents(['position', 'velocity']);
        
        for (const entity of entities) {
            const position = scene.getComponent(entity.id, 'position');
            const velocity = scene.getComponent(entity.id, 'velocity');
            
            if (!position || !velocity) continue;
            
            const positionData = position.data as { x: number; y: number };
            const velocityData = velocity.data as { x: number; y: number };
            
            // Update position based on velocity
            positionData.x += velocityData.x * deltaTime / 1000;
            positionData.y += velocityData.y * deltaTime / 1000;
            
            // Optional: Add boundary wrapping
            const bounds = this.getWorldBounds();
            if (bounds) {
                if (positionData.x < bounds.left) positionData.x = bounds.right;
                if (positionData.x > bounds.right) positionData.x = bounds.left;
                if (positionData.y < bounds.top) positionData.y = bounds.bottom;
                if (positionData.y > bounds.bottom) positionData.y = bounds.top;
            }
        }
    }
    
    setWorldBounds(left: number, top: number, right: number, bottom: number): void {
        this.worldBounds = { left, top, right, bottom };
    }
    
    getWorldBounds(): WorldBounds | null {
        return this.worldBounds;
    }
}