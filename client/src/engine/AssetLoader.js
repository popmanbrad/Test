export class AssetLoader {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.images = new Map();
        this.sounds = new Map();
        this.data = new Map();
        this.loadingPromises = new Map();
    }
    
    async loadImage(name, src) {
        // Check if already loaded
        if (this.images.has(name)) {
            return this.images.get(name);
        }
        
        // Check if currently loading
        if (this.loadingPromises.has(name)) {
            return this.loadingPromises.get(name);
        }
        
        // Create loading promise
        const promise = new Promise((resolve, reject) => {
            const img = new Image();
            
            img.onload = () => {
                this.images.set(name, img);
                this.loadingPromises.delete(name);
                this.eventBus.emit('asset:loaded', { type: 'image', name, src });
                resolve(img);
            };
            
            img.onerror = () => {
                this.loadingPromises.delete(name);
                this.eventBus.emit('asset:error', { type: 'image', name, src, error: 'Failed to load image' });
                reject(new Error(`Failed to load image: ${src}`));
            };
            
            img.src = src;
            this.eventBus.emit('asset:loading', { type: 'image', name, src });
        });
        
        this.loadingPromises.set(name, promise);
        return promise;
    }
    
    async loadJSON(name, src) {
        if (this.data.has(name)) {
            return this.data.get(name);
        }
        
        if (this.loadingPromises.has(name)) {
            return this.loadingPromises.get(name);
        }
        
        const promise = fetch(src)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
                return response.json();
            })
            .then(data => {
                this.data.set(name, data);
                this.loadingPromises.delete(name);
                this.eventBus.emit('asset:loaded', { type: 'json', name, src });
                return data;
            })
            .catch(error => {
                this.loadingPromises.delete(name);
                this.eventBus.emit('asset:error', { type: 'json', name, src, error });
                throw error;
            });
        
        this.loadingPromises.set(name, promise);
        return promise;
    }
    
    async loadSound(name, src) {
        // For now, we'll just store the URL
        // In a real implementation, you might use Web Audio API
        this.sounds.set(name, src);
        this.eventBus.emit('asset:loaded', { type: 'sound', name, src });
        return src;
    }
    
    getImage(name) {
        return this.images.get(name);
    }
    
    getJSON(name) {
        return this.data.get(name);
    }
    
    getSound(name) {
        return this.sounds.get(name);
    }
    
    isLoaded(name) {
        return this.images.has(name) || this.data.has(name) || this.sounds.has(name);
    }
    
    isLoading(name) {
        return this.loadingPromises.has(name);
    }
    
    getProgress() {
        const total = this.images.size + this.data.size + this.sounds.size + this.loadingPromises.size;
        const loaded = this.images.size + this.data.size + this.sounds.size;
        return total > 0 ? loaded / total : 1;
    }
    
    // Create a simple colored rectangle as placeholder for missing images
    createPlaceholderImage(width, height, color = '#ff00ff') {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, width, height);
        return canvas;
    }
}