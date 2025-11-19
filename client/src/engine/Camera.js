export class Camera {
    constructor(viewportWidth, viewportHeight) {
        this.x = 0;
        this.y = 0;
        this.zoom = 1.0;
        this.viewportWidth = viewportWidth;
        this.viewportHeight = viewportHeight;
        
        // Camera constraints
        this.minZoom = 0.1;
        this.maxZoom = 5.0;
        this.bounds = null; // { x, y, width, height }
        
        // Smoothing for camera movement
        this.targetX = 0;
        this.targetY = 0;
        this.targetZoom = 1.0;
        this.smoothing = 0.1;
        
        // Shake effect
        this.shake = {
            x: 0,
            y: 0,
            duration: 0,
            intensity: 0
        };
    }
    
    update(deltaTime) {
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
    
    applyTransform(ctx) {
        ctx.save();
        
        // Apply camera transform
        ctx.translate(this.viewportWidth / 2, this.viewportHeight / 2);
        ctx.scale(this.zoom, this.zoom);
        ctx.translate(-this.x - this.shake.x, -this.y - this.shake.y);
    }
    
    worldToScreen(worldX, worldY) {
        const screenX = (worldX - this.x) * this.zoom + this.viewportWidth / 2;
        const screenY = (worldY - this.y) * this.zoom + this.viewportHeight / 2;
        return { x: screenX, y: screenY };
    }
    
    screenToWorld(screenX, screenY) {
        const worldX = (screenX - this.viewportWidth / 2) / this.zoom + this.x;
        const worldY = (screenY - this.viewportHeight / 2) / this.zoom + this.y;
        return { x: worldX, y: worldY };
    }
    
    setPosition(x, y) {
        this.targetX = x;
        this.targetY = y;
    }
    
    setZoom(zoom) {
        this.targetZoom = Math.max(this.minZoom, Math.min(this.maxZoom, zoom));
    }
    
    pan(dx, dy) {
        this.targetX += dx / this.zoom;
        this.targetY += dy / this.zoom;
    }
    
    zoom(delta) {
        const newZoom = this.targetZoom + delta;
        this.setZoom(newZoom);
    }
    
    zoomAt(screenX, screenY, delta) {
        // Zoom at a specific screen point (like mouse position)
        const worldPos = this.screenToWorld(screenX, screenY);
        
        this.zoom(delta);
        
        // Adjust position to keep the same world point under the cursor
        const newWorldPos = this.screenToWorld(screenX, screenY);
        this.targetX += worldPos.x - newWorldPos.x;
        this.targetY += worldPos.y - newWorldPos.y;
    }
    
    follow(target, options = {}) {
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
    
    setBounds(x, y, width, height) {
        this.bounds = { x, y, width, height };
    }
    
    removeBounds() {
        this.bounds = null;
    }
    
    applyConstraints() {
        if (!this.bounds) return;
        
        // Calculate visible area at current zoom
        const visibleWidth = this.viewportWidth / this.zoom;
        const visibleHeight = this.viewportHeight / this.zoom;
        
        // Constrain position
        const minX = this.bounds.x + visibleWidth / 2;
        const maxX = this.bounds.x + this.bounds.width - visibleWidth / 2;
        const minY = this.bounds.y + visibleHeight / 2;
        const maxY = this.bounds.y + this.bounds.height - visibleHeight / 2;
        
        this.targetX = Math.max(minX, Math.min(maxX, this.targetX));
        this.targetY = Math.max(minY, Math.min(maxY, this.targetY));
    }
    
    shake(intensity, duration) {
        this.shake.intensity = intensity;
        this.shake.duration = duration;
    }
    
    getVisibleBounds() {
        const halfWidth = (this.viewportWidth / this.zoom) / 2;
        const halfHeight = (this.viewportHeight / this.zoom) / 2;
        
        return {
            left: this.x - halfWidth,
            right: this.x + halfWidth,
            top: this.y - halfHeight,
            bottom: this.y + halfHeight,
            width: halfWidth * 2,
            height: halfHeight * 2
        };
    }
    
    isVisible(worldX, worldY, width = 0, height = 0) {
        const bounds = this.getVisibleBounds();
        
        return worldX + width >= bounds.left &&
               worldX <= bounds.right &&
               worldY + height >= bounds.top &&
               worldY <= bounds.bottom;
    }
    
    resize(viewportWidth, viewportHeight) {
        this.viewportWidth = viewportWidth;
        this.viewportHeight = viewportHeight;
    }
}