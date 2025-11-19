export class MovementSystem {
    init(scene) {
        this.scene = scene;
    }
    
    update(deltaTime, scene) {
        const entities = scene.queryComponents(['position', 'velocity']);
        
        for (const { entity, components } of entities) {
            const { position, velocity } = components;
            
            // Update position based on velocity
            position.x += velocity.x * deltaTime / 1000;
            position.y += velocity.y * deltaTime / 1000;
            
            // Optional: Add boundary wrapping
            const bounds = this.getWorldBounds();
            if (bounds) {
                if (position.x < bounds.left) position.x = bounds.right;
                if (position.x > bounds.right) position.x = bounds.left;
                if (position.y < bounds.top) position.y = bounds.bottom;
                if (position.y > bounds.bottom) position.y = bounds.top;
            }
        }
    }
    
    setWorldBounds(left, top, right, bottom) {
        this.worldBounds = { left, top, right, bottom };
    }
    
    getWorldBounds() {
        return this.worldBounds || null;
    }
}