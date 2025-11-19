export class DebugOverlay {
    constructor() {
        this.isVisible = false;
        this.element = document.getElementById('debugOverlay');
        this.data = {};
        
        // Performance tracking
        this.frameCount = 0;
        this.lastFrameTime = performance.now();
        this.frameTimeHistory = [];
        this.maxHistorySize = 60;
        
        // Memory tracking
        this.memoryHistory = [];
        this.maxMemoryHistory = 60;
        
        this.setupToggle();
    }
    
    setupToggle() {
        // Add keyboard shortcut listener
        document.addEventListener('keydown', (event) => {
            if (event.key === 'd' || event.key === 'D') {
                if (event.ctrlKey || event.metaKey) {
                    this.toggle();
                }
            }
        });
    }
    
    toggle() {
        this.isVisible = !this.isVisible;
        this.element.style.display = this.isVisible ? 'block' : 'none';
    }
    
    show() {
        this.isVisible = true;
        this.element.style.display = 'block';
    }
    
    hide() {
        this.isVisible = false;
        this.element.style.display = 'none';
    }
    
    update(data) {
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
        if (performance.memory) {
            const memoryMB = performance.memory.usedJSHeapSize / 1024 / 1024;
            this.memoryHistory.push(memoryMB);
            if (this.memoryHistory.length > this.maxMemoryHistory) {
                this.memoryHistory.shift();
            }
        }
        
        // Update display
        this.render();
    }
    
    render() {
        if (!this.isVisible) return;
        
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
        document.getElementById('fps').textContent = `${avgFPS.toFixed(1)} (min: ${(1000/maxFrameTime).toFixed(1)}, max: ${(1000/minFrameTime).toFixed(1)})`;
        document.getElementById('entityCount').textContent = this.data.entityCount || 0;
        document.getElementById('cameraPos').textContent = `${Math.round(this.data.cameraX || 0)}, ${Math.round(this.data.cameraY || 0)}`;
        document.getElementById('zoomLevel').textContent = (this.data.zoom || 1).toFixed(2);
        document.getElementById('timeScale').textContent = (this.data.timeScale || 1).toFixed(1);
        
        // Add additional debug info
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
    
    addCustomData(key, value) {
        if (!this.data.custom) {
            this.data.custom = {};
        }
        this.data.custom[key] = value;
    }
    
    removeCustomData(key) {
        if (this.data.custom) {
            delete this.data.custom[key];
        }
    }
    
    log(message, type = 'info') {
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
    
    clearLog() {
        this.removeCustomData('log');
    }
    
    // Performance profiling helpers
    startProfile(name) {
        console.time(name);
    }
    
    endProfile(name) {
        console.timeEnd(name);
        if (this.isVisible) {
            const times = console.timeLog ? console.timeLog(name) : 'Profile completed';
            this.addCustomData(`profile_${name}`, times);
        }
    }
    
    // Visual debugging helpers
    drawDebugBox(ctx, x, y, width, height, color = '#00ff00', lineWidth = 1) {
        if (!this.isVisible) return;
        
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.strokeRect(x, y, width, height);
        ctx.restore();
    }
    
    drawDebugPoint(ctx, x, y, color = '#ff0000', size = 3) {
        if (!this.isVisible) return;
        
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    
    drawDebugText(ctx, text, x, y, color = '#00ff00', font = '12px monospace') {
        if (!this.isVisible) return;
        
        ctx.save();
        ctx.fillStyle = color;
        ctx.font = font;
        ctx.fillText(text, x, y);
        ctx.restore();
    }
}