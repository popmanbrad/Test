export class RenderSystem {
    init(scene) {
        this.scene = scene;
    }
    
    render(ctx, assetLoader, scene, alpha) {
        // Get entities with position and sprite components
        const entities = scene.queryComponents(['position', 'sprite']);
        
        for (const { entity, components } of entities) {
            const { position, sprite } = components;
            
            // Get the sprite image
            const image = assetLoader.getImage(sprite);
            if (!image) {
                // Draw placeholder if image not found
                this.drawPlaceholder(ctx, position, sprite);
                continue;
            }
            
            // Get dimensions
            const width = entity.width || image.width;
            const height = entity.height || image.height;
            
            // Calculate interpolated position for smooth rendering
            const renderX = position.x;
            const renderY = position.y;
            
            // Draw the sprite
            ctx.save();
            ctx.drawImage(
                image,
                renderX - width / 2,
                renderY - height / 2,
                width,
                height
            );
            ctx.restore();
        }
    }
    
    drawPlaceholder(ctx, position, spriteName) {
        // Draw a colored rectangle as placeholder
        const size = 32;
        const color = this.getPlaceholderColor(spriteName);
        
        ctx.save();
        ctx.fillStyle = color;
        ctx.fillRect(
            position.x - size / 2,
            position.y - size / 2,
            size,
            size
        );
        
        // Draw sprite name
        ctx.fillStyle = '#ffffff';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(spriteName, position.x, position.y + 3);
        ctx.restore();
    }
    
    getPlaceholderColor(spriteName) {
        // Generate consistent color based on sprite name
        let hash = 0;
        for (let i = 0; i < spriteName.length; i++) {
            hash = spriteName.charCodeAt(i) + ((hash << 5) - hash);
        }
        
        const hue = Math.abs(hash) % 360;
        return `hsl(${hue}, 70%, 50%)`;
    }
}