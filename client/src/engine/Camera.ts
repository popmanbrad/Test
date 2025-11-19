import type { Camera as ICamera } from '@shared';

export interface CameraBounds {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface CameraTarget {
    x: number;
    y: number;
}

export interface FollowOptions {
    offsetX?: number;
    offsetY?: number;
    smoothing?: number;
    zoomLevel?: number;
}

export interface VisibleBounds {
    left: number;
    right: number;
    top: number;
    bottom: number;
    width: number;
    height: number;
}

export class Camera implements ICamera {
    public x = 0;
    public y = 0;
    public zoom = 1.0;
    public width: number;
    public height: number;
    
    // Camera constraints
    private minZoom = 0.1;
    private maxZoom = 5.0;
    private bounds: CameraBounds | null = null;
    
    // Smoothing for camera movement
    private targetX = 0;
    private targetY = 0;
    private targetZoom = 1.0;
    private smoothing = 0.1;
    
    // Shake effect
    private shake = {
        x: 0,
        y: 0,
        duration: 0,
        intensity: 0
    };

    constructor(viewportWidth: number, viewportHeight: number) {
        this.width = viewportWidth;
        this.height = viewportHeight;
    }
    
    update(deltaTime: number): void {
        // Smooth camera movement
        this.x += (this.targetX - this.x) * this.smoothing;
        this.y += (this.targetY - this.y) * this.smoothing;
        this.zoom += (this.targetZoom - this.zoom) * this.smoothing;
        
        // Update shake effect
        if (this.shake.duration > 0) {
            this.shake.duration -= deltaTime;
            if (this.shake.duration <= 0) {
                this.shake.x = 0;
                this.shake.y = 0;
                this.shake.intensity = 0;
            } else {
                this.shake.x = (Math.random() - 0.5) * this.shake.intensity;
                this.shake.y = (Math.random() - 0.5) * this.shake.intensity;
            }
        }
        
        // Apply constraints
        this.applyConstraints();
    }
    
    applyTransform(ctx: CanvasRenderingContext2D): void {
        ctx.save();
        
        // Apply camera transform
        ctx.translate(this.width / 2, this.height / 2);
        ctx.scale(this.zoom, this.zoom);
        ctx.translate(-this.x - this.shake.x, -this.y - this.shake.y);
    }
    
    worldToScreen(worldX: number, worldY: number): { x: number; y: number } {
        const screenX = (worldX - this.x) * this.zoom + this.width / 2;
        const screenY = (worldY - this.y) * this.zoom + this.height / 2;
        return { x: screenX, y: screenY };
    }
    
    screenToWorld(screenX: number, screenY: number): { x: number; y: number } {
        const worldX = (screenX - this.width / 2) / this.zoom + this.x;
        const worldY = (screenY - this.height / 2) / this.zoom + this.y;
        return { x: worldX, y: worldY };
    }
    
    setPosition(x: number, y: number): void {
        this.targetX = x;
        this.targetY = y;
    }
    
    setZoom(zoom: number): void {
        this.targetZoom = Math.max(this.minZoom, Math.min(this.maxZoom, zoom));
    }
    
    pan(dx: number, dy: number): void {
        this.targetX += dx / this.zoom;
        this.targetY += dy / this.zoom;
    }
    
    zoom(delta: number): void {
        const newZoom = this.targetZoom + delta;
        this.setZoom(newZoom);
    }
    
    zoomAt(screenX: number, screenY: number, delta: number): void {
        // Zoom at a specific screen point (like mouse position)
        const worldPos = this.screenToWorld(screenX, screenY);
        
        this.zoom(delta);
        
        // Adjust position to keep the same world point under the cursor
        const newWorldPos = this.screenToWorld(screenX, screenY);
        this.targetX += worldPos.x - newWorldPos.x;
        this.targetY += worldPos.y - newWorldPos.y;
    }
    
    follow(target: CameraTarget, options: FollowOptions = {}): void {
        const {
            offsetX = 0,
            offsetY = 0,
            smoothing = this.smoothing,
            zoomLevel = this.zoom
        } = options;
        
        if (target && typeof target.x === 'number' && typeof target.y === 'number') {
            this.targetX = target.x + offsetX;
            this.targetY = target.y + offsetY;
            this.targetZoom = zoomLevel;
            this.smoothing = smoothing;
        }
    }
    
    setBounds(x: number, y: number, width: number, height: number): void {
        this.bounds = { x, y, width, height };
    }
    
    removeBounds(): void {
        this.bounds = null;
    }
    
    private applyConstraints(): void {
        if (!this.bounds) return;
        
        // Calculate visible area at current zoom
        const visibleWidth = this.width / this.zoom;
        const visibleHeight = this.height / this.zoom;
        
        // Constrain position
        const minX = this.bounds.x + visibleWidth / 2;
        const maxX = this.bounds.x + this.bounds.width - visibleWidth / 2;
        const minY = this.bounds.y + visibleHeight / 2;
        const maxY = this.bounds.y + this.bounds.height - visibleHeight / 2;
        
        this.targetX = Math.max(minX, Math.min(maxX, this.targetX));
        this.targetY = Math.max(minY, Math.min(maxY, this.targetY));
    }
    
    shake(intensity: number, duration: number): void {
        this.shake.intensity = intensity;
        this.shake.duration = duration;
    }
    
    getVisibleBounds(): VisibleBounds {
        const halfWidth = (this.width / this.zoom) / 2;
        const halfHeight = (this.height / this.zoom) / 2;
        
        return {
            left: this.x - halfWidth,
            right: this.x + halfWidth,
            top: this.y - halfHeight,
            bottom: this.y + halfHeight,
            width: halfWidth * 2,
            height: halfHeight * 2
        };
    }
    
    isVisible(worldX: number, worldY: number, width = 0, height = 0): boolean {
        const bounds = this.getVisibleBounds();
        
        return worldX + width >= bounds.left &&
               worldX <= bounds.right &&
               worldY + height >= bounds.top &&
               worldY <= bounds.bottom;
    }
    
    resize(viewportWidth: number, viewportHeight: number): void {
        this.width = viewportWidth;
        this.height = viewportHeight;
    }
}