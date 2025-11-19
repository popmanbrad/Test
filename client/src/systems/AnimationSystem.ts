import type { System, Scene, AnimationComponent, Animation } from '@shared';

export class AnimationSystem implements System {
    name = 'animationSystem';
    
    init(scene: Scene): void {
        // Initialize animation system
    }
    
    update(deltaTime: number, scene: Scene): void {
        const entities = scene.queryComponents(['animation']);
        
        for (const entity of entities) {
            const animation = scene.getComponent<AnimationComponent>(entity.id, 'animation');
            if (!animation) continue;
            
            const animationData = animation.data;
            const currentAnimation = animationData.animations.get(animationData.currentAnimation);
            
            if (!currentAnimation) continue;
            
            // Update frame timer
            animationData.frameTimer += deltaTime / 1000;
            
            // Check if we need to advance frames
            if (animationData.frameTimer >= currentAnimation.frameDuration) {
                animationData.frameTimer -= currentAnimation.frameDuration;
                animationData.currentFrame++;
                
                // Handle animation looping
                if (animationData.currentFrame >= currentAnimation.frames.length) {
                    if (currentAnimation.loop) {
                        animationData.currentFrame = 0;
                    } else {
                        animationData.currentFrame = currentAnimation.frames.length - 1;
                    }
                }
            }
        }
    }
    
    render(ctx: CanvasRenderingContext2D, scene: Scene, alpha: number): void {
        // Animation rendering is typically handled by the render system
        // This system only updates animation state
    }
    
    // Helper method to create animations
    createAnimation(name: string, frames: number[], frameDuration: number, loop = true): Animation {
        return {
            name,
            frames,
            frameDuration,
            loop
        };
    }
    
    // Helper method to set animation on entity
    setEntityAnimation(scene: Scene, entityId: string, animationName: string): void {
        const animation = scene.getComponent<AnimationComponent>(entityId, 'animation');
        if (animation) {
            animation.data.currentAnimation = animationName;
            animation.data.currentFrame = 0;
            animation.data.frameTimer = 0;
        }
    }
}