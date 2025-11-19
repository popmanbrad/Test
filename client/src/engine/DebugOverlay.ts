export interface DebugData {
    fps?: number;
    entityCount?: number;
    cameraX?: number;
    cameraY?: number;
    zoom?: number;
    timeScale?: number;
    viewportWidth?: number;
    viewportHeight?: number;
    custom?: Record<string, unknown>;
}

export class DebugOverlay {
    private isVisible = false;
    private element: HTMLElement | null;
    private data: DebugData = {};
    
    // Performance tracking
    private frameCount = 0;
    private lastFrameTime = performance.now();
    private frameTimeHistory: number[] = [];
    private maxHistorySize = 60;
    
    // Memory tracking
    private memoryHistory: number[] = [];
    private maxMemoryHistory = 60;
    
    constructor() {
        this.element = document.getElementById('debugInfo');
        this.setupToggle();
    }
    
    private setupToggle(): void {
        // Toggle is handled by GameEngine, but we keep this for direct access
        document.addEventListener('keydown', (event) => {
            if ((event.key === 'd' || event.key === 'D') && (event.ctrlKey || event.metaKey)) {
                this.toggle();
            }
        });
    }
    
    toggle(): void {
        this.isVisible = !this.isVisible;
        if (this.element) {
            this.element.style.display = this.isVisible ? 'block' : 'none';
        }
    }
    
    show(): void {
        this.isVisible = true;
        if (this.element) {
            this.element.style.display = 'block';
        }
    }
    
    hide(): void {
        this.isVisible = false;
        if (this.element) {
            this.element.style.display = 'none';
        }
    }
    
    update(data: DebugData): void {
        if (!this.isVisible) return;
        
        // Update stored data
        Object.assign(this.data, data);
        
        // Update frame timing
        const now = performance.now();
        const frameTime = now - this.lastFrameTime;
        this.lastFrameTime = now;
        
        this.frameTimeHistory.push(frameTime);
        if (this.frameTimeHistory.length > this.maxHistorySize) {
            this.frameTimeHistory.shift();
        }
        
        // Update memory usage if available
        if ((performance as any).memory) {
            const memoryMB = (performance as any).memory.usedJSHeapSize / 1024 / 1024;
            this.memoryHistory.push(memoryMB);
            if (this.memoryHistory.length > this.maxMemoryHistory) {
                this.memoryHistory.shift();
            }
        }
        
        // Update display
        this.render();
    }
    
    private render(): void {
        if (!this.isVisible || !this.element) return;
        
        // Calculate performance metrics
        const avgFrameTime = this.frameTimeHistory.reduce((a, b) => a + b, 0) / this.frameTimeHistory.length;
        const avgFPS = 1000 / avgFrameTime;
        const minFrameTime = Math.min(...this.frameTimeHistory);
        const maxFrameTime = Math.max(...this.frameTimeHistory);
        
        // Calculate memory metrics
        let currentMemory = 0;
        let avgMemory = 0;
        if (this.memoryHistory.length > 0) {
            currentMemory = this.memoryHistory[this.memoryHistory.length - 1];
            avgMemory = this.memoryHistory.reduce((a, b) => a + b, 0) / this.memoryHistory.length;
        }
        
        // Update DOM elements
        const fpsElement = document.getElementById('fps');
        const entityCountElement = document.getElementById('entityCount');
        const gameTimeElement = document.getElementById('gameTime');
        const cameraXElement = document.getElementById('cameraX');
        const cameraYElement = document.getElementById('cameraY');
        const cameraZoomElement = document.getElementById('cameraZoom');
        
        if (fpsElement) {
            fpsElement.textContent = avgFPS.toFixed(0);
        }
        if (entityCountElement) {
            entityCountElement.textContent = (this.data.entityCount || 0).toString();
        }
        if (gameTimeElement) {
            gameTimeElement.textContent = ((Date.now() % 100000) / 1000).toFixed(2);
        }
        if (cameraXElement) {
            cameraXElement.textContent = Math.round(this.data.cameraX || 0).toString();
        }
        if (cameraYElement) {
            cameraYElement.textContent = Math.round(this.data.cameraY || 0).toString();
        }
        if (cameraZoomElement) {
            cameraZoomElement.textContent = (this.data.zoom || 1).toFixed(1);
        }
        
        // Add additional debug info to element
        let debugHTML = `
            <div>FPS: ${avgFPS.toFixed(1)} (min: ${(1000/maxFrameTime).toFixed(1)}, max: ${(1000/minFrameTime).toFixed(1)})</div>
            <div>Frame Time: ${avgFrameTime.toFixed(2)}ms</div>
            <div>Entities: ${this.data.entityCount || 0}</div>
            <div>Camera: ${Math.round(this.data.cameraX || 0)}, ${Math.round(this.data.cameraY || 0)}</div>
            <div>Zoom: ${(this.data.zoom || 1).toFixed(2)}</div>
            <div>Time Scale: ${(this.data.timeScale || 1).toFixed(1)}</div>
        `;
        
        if (currentMemory > 0) {
            debugHTML += `
                <div>Memory: ${currentMemory.toFixed(1)}MB (avg: ${avgMemory.toFixed(1)}MB)</div>
            `;
        }
        
        // Add custom debug data
        if (this.data.custom) {
            for (const [key, value] of Object.entries(this.data.custom)) {
                debugHTML += `<div>${key}: ${value}</div>`;
            }
        }
        
        // Add system info
        debugHTML += `
            <div style="margin-top: 10px; border-top: 1px solid #00ff00; padding-top: 5px;">
                <div>Viewport: ${this.data.viewportWidth || 0}x${this.data.viewportHeight || 0}</div>
                <div>Timestamp: ${Date.now()}</div>
            </div>
        `;
        
        this.element.innerHTML = debugHTML;
    }
    
    addCustomData(key: string, value: unknown): void {
        if (!this.data.custom) {
            this.data.custom = {};
        }
        this.data.custom[key] = value;
    }
    
    removeCustomData(key: string): void {
        if (this.data.custom) {
            delete this.data.custom[key];
        }
    }
    
    log(message: string, type: 'info' | 'warning' | 'error' | 'debug' = 'info'): void {
        const timestamp = new Date().toLocaleTimeString();
        const color = {
            'info': '#00ff00',
            'warning': '#ffff00',
            'error': '#ff0000',
            'debug': '#00ffff'
        }[type] || '#00ff00';
        
        console.log(`%c[${timestamp}] ${message}`, `color: ${color}`);
        
        if (this.isVisible) {
            this.addCustomData('log', `[${timestamp}] ${message}`);
        }
    }
    
    clearLog(): void {
        this.removeCustomData('log');
    }
    
    // Performance profiling helpers
    startProfile(name: string): void {
        console.time(name);
    }
    
    endProfile(name: string): void {
        console.timeEnd(name);
        if (this.isVisible) {
            this.addCustomData(`profile_${name}`, 'Profile completed');
        }
    }
    
    // Visual debugging helpers
    drawDebugBox(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, color = '#00ff00', lineWidth = 1): void {
        if (!this.isVisible) return;
        
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.strokeRect(x, y, width, height);
        ctx.restore();
    }
    
    drawDebugPoint(ctx: CanvasRenderingContext2D, x: number, y: number, color = '#ff0000', size = 3): void {
        if (!this.isVisible) return;
        
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    
    drawDebugText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color = '#00ff00', font = '12px monospace'): void {
        if (!this.isVisible) return;
        
        ctx.save();
        ctx.fillStyle = color;
        ctx.font = font;
        ctx.fillText(text, x, y);
        ctx.restore();
    }
}