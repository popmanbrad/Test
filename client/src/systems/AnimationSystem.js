export class AnimationSystem {
    constructor() {
        this.animations = new Map();
    }
    
    init(scene) {
        this.scene = scene;
    }
    
    update(deltaTime, scene) {
        const entities = scene.queryComponents(['animation']);
        
        for (const { entity, components } of entities) {
            const { animation } = components;
            
            // Update animation timer
            animation.timer += deltaTime / 1000; // Convert to seconds
            
            // Check if it's time to advance frames
            if (animation.timer >= animation.frameDuration) {
                animation.timer -= animation.frameDuration;
                animation.currentFrame = (animation.currentFrame + 1) % animation.frames.length;
                animation.currentFrameTime = 0;
            }
            
            animation.currentFrameTime = animation.timer;
        }
    }
    
    render(ctx, assetLoader, scene, alpha) {
        const entities = scene.queryComponents(['position', 'animation']);
        
        for (const { entity, components } of entities) {
            const { position, animation } = components;
            
            // Get current frame
            const frame = animation.frames[animation.currentFrame];
            if (!frame) continue;
            
            // Get the image for this frame
            const image = assetLoader.getImage(frame.image || animation.defaultImage);
            if (!image) continue;
            
            // Calculate frame rectangle
            const frameX = frame.x || 0;
            const frameY = frame.y || 0;
            const frameWidth = frame.width || animation.frameWidth;
            const frameHeight = frame.height || animation.frameHeight;
            
            // Get render dimensions
            const width = entity.width || frameWidth;
            const height = entity.height || frameHeight;
            
            // Apply flip if needed
            const scaleX = animation.flipX ? -1 : 1;
            const scaleY = animation.flipY ? -1 : 1;
            
            ctx.save();
            
            // Move to entity position
            ctx.translate(position.x, position.y);
            
            // Apply flipping
            ctx.scale(scaleX, scaleY);
            
            // Draw the frame
            ctx.drawImage(
                image,
                frameX, frameY, frameWidth, frameHeight,
                -width / 2, -height / 2, width, height
            );
            
            ctx.restore();
        }
    }
    
    // Helper method to create animation data
    createAnimation(config) {
        return {
            frames: config.frames || [],
            currentFrame: 0,
            currentFrameTime: 0,
            timer: 0,
            frameDuration: config.frameDuration || 0.1,
            frameWidth: config.frameWidth,
            frameHeight: config.frameHeight,
            defaultImage: config.image,
            loop: config.loop !== false,
            playing: config.playing !== false,
            flipX: config.flipX || false,
            flipY: config.flipY || false,
            onComplete: config.onComplete
        };
    }
    
    // Helper method to create sprite sheet frames
    createSpriteSheetFrames(config) {
        const frames = [];
        const {
            image,
            frameWidth,
            frameHeight,
            columns,
            rows,
            startX = 0,
            startY = 0,
            spacing = 0
        } = config;
        
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < columns; col++) {
                frames.push({
                    image,
                    x: startX + col * (frameWidth + spacing),
                    y: startY + row * (frameHeight + spacing),
                    width: frameWidth,
                    height: frameHeight
                });
            }
        }
        
        return frames;
    }
    
    playAnimation(entityId, animationName) {
        const entity = this.scene.entities.get(entityId);
        if (!entity) return;
        
        const animation = this.scene.getComponent(entityId, 'animation');
        if (animation && animation.animations && animation.animations[animationName]) {
            animation.currentAnimation = animationName;
            animation.frames = animation.animations[animationName];
            animation.currentFrame = 0;
            animation.timer = 0;
            animation.playing = true;
        }
    }
    
    stopAnimation(entityId) {
        const animation = this.scene.getComponent(entityId, 'animation');
        if (animation) {
            animation.playing = false;
        }
    }
}