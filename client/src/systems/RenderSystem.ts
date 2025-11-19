import type { System, Scene, AssetLoader } from '@shared';

export class RenderSystem implements System {
    name = 'renderSystem';
    private scene: Scene | null = null;
    
    init(scene: Scene): void {
        this.scene = scene;
    }
    
    render(ctx: CanvasRenderingContext2D, scene: Scene, alpha: number): void {
        // Get entities with position and render components
        const entities = scene.queryComponents(['position', 'render']);
        
        for (const entity of entities) {
            const position = scene.getComponent(entity.id, 'position');
            const render = scene.getComponent(entity.id, 'render');
            
            if (!position || !render) continue;
            
            const positionData = position.data as { x: number; y: number };
            const renderData = render.data as { 
                width?: number; 
                height?: number; 
                sprite?: string; 
                color?: string 
            };
            
            // Get sprite image if available
            if (renderData.sprite) {
                const assetLoader = this.getAssetLoader();
                if (assetLoader) {
                    const image = assetLoader.getImage(renderData.sprite);
                    if (image) {
                        this.drawImage(ctx, image, positionData, renderData);
                        continue;
                    }
                }
            }
            
            // Draw placeholder if no image or sprite not found
            this.drawPlaceholder(ctx, positionData, renderData);
        }
    }
    
    private drawImage(
        ctx: CanvasRenderingContext2D, 
        image: HTMLImageElement, 
        position: { x: number; y: number }, 
        renderData: { width?: number; height?: number }
    ): void {
        const width = renderData.width || image.width;
        const height = renderData.height || image.height;
        
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.drawImage(
            image,
            position.x - width / 2,
            position.y - height / 2,
            width,
            height
        );
        ctx.restore();
    }
    
    private drawPlaceholder(
        ctx: CanvasRenderingContext2D, 
        position: { x: number; y: number }, 
        renderData: { width?: number; height?: number; sprite?: string; color?: string }
    ): void {
        const size = renderData.width || renderData.height || 32;
        const color = renderData.color || this.getPlaceholderColor(renderData.sprite || 'default');
        
        ctx.save();
        ctx.fillStyle = color;
        ctx.fillRect(
            position.x - size / 2,
            position.y - size / 2,
            size,
            size
        );
        
        // Draw sprite name if available
        if (renderData.sprite) {
            ctx.fillStyle = '#ffffff';
            ctx.font = '10px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(renderData.sprite, position.x, position.y);
        }
        ctx.restore();
    }
    
    private getPlaceholderColor(spriteName: string): string {
        // Generate consistent color based on sprite name
        let hash = 0;
        for (let i = 0; i < spriteName.length; i++) {
            hash = spriteName.charCodeAt(i) + ((hash << 5) - hash);
        }
        
        const hue = Math.abs(hash) % 360;
        return `hsl(${hue}, 70%, 50%)`;
    }
    
    private getAssetLoader(): AssetLoader | null {
        // This would typically be injected or accessed via service locator
        // For now, return null and let the system handle missing assets
        return null;
    }
}