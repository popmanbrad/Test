import type { AssetLoader as IAssetLoader, Asset } from '@shared';
import { EventBus } from './EventBus';

export class AssetLoader implements IAssetLoader {
    public images = new Map<string, HTMLImageElement>();
    public sounds = new Map<string, string>();
    public data = new Map<string, unknown>();
    private loadingPromises = new Map<string, Promise<unknown>>();
    private eventBus: EventBus;

    constructor(eventBus: EventBus) {
        this.eventBus = eventBus;
    }
    
    async loadImage(id: string, url: string): Promise<HTMLImageElement> {
        // Check if already loaded
        if (this.images.has(id)) {
            return this.images.get(id)!;
        }
        
        // Check if currently loading
        if (this.loadingPromises.has(id)) {
            return this.loadingPromises.get(id) as Promise<HTMLImageElement>;
        }
        
        // Create loading promise
        const promise = new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            
            img.onload = () => {
                this.images.set(id, img);
                this.loadingPromises.delete(id);
                this.eventBus.emit('asset:loaded', { type: 'image', id, url });
                resolve(img);
            };
            
            img.onerror = () => {
                this.loadingPromises.delete(id);
                this.eventBus.emit('asset:error', { type: 'image', id, url, error: 'Failed to load image' });
                reject(new Error(`Failed to load image: ${url}`));
            };
            
            img.src = url;
            this.eventBus.emit('asset:loading', { type: 'image', id, url });
        });
        
        this.loadingPromises.set(id, promise);
        return promise;
    }
    
    async loadAudio(id: string, url: string): Promise<HTMLAudioElement> {
        // Check if already loaded
        if (this.sounds.has(id)) {
            const audio = new Audio(this.sounds.get(id)!);
            return audio;
        }
        
        // Check if currently loading
        if (this.loadingPromises.has(id)) {
            return this.loadingPromises.get(id) as Promise<HTMLAudioElement>;
        }
        
        // Create loading promise
        const promise = new Promise<HTMLAudioElement>((resolve, reject) => {
            const audio = new Audio();
            
            audio.addEventListener('canplaythrough', () => {
                this.sounds.set(id, url);
                this.loadingPromises.delete(id);
                this.eventBus.emit('asset:loaded', { type: 'audio', id, url });
                resolve(audio);
            }, { once: true });
            
            audio.addEventListener('error', () => {
                this.loadingPromises.delete(id);
                this.eventBus.emit('asset:error', { type: 'audio', id, url, error: 'Failed to load audio' });
                reject(new Error(`Failed to load audio: ${url}`));
            }, { once: true });
            
            audio.src = url;
            this.eventBus.emit('asset:loading', { type: 'audio', id, url });
        });
        
        this.loadingPromises.set(id, promise);
        return promise;
    }
    
    async loadJSON(id: string, url: string): Promise<unknown> {
        if (this.data.has(id)) {
            return this.data.get(id);
        }
        
        if (this.loadingPromises.has(id)) {
            return this.loadingPromises.get(id);
        }
        
        const promise = fetch(url)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
                return response.json();
            })
            .then(data => {
                this.data.set(id, data);
                this.loadingPromises.delete(id);
                this.eventBus.emit('asset:loaded', { type: 'json', id, url });
                return data;
            })
            .catch(error => {
                this.loadingPromises.delete(id);
                this.eventBus.emit('asset:error', { type: 'json', id, url, error });
                throw error;
            });
        
        this.loadingPromises.set(id, promise);
        return promise;
    }
    
    getImage(id: string): HTMLImageElement | undefined {
        return this.images.get(id);
    }
    
    getAudio(id: string): HTMLAudioElement | undefined {
        const url = this.sounds.get(id);
        if (url) {
            return new Audio(url);
        }
        return undefined;
    }
    
    getJSON(id: string): unknown {
        return this.data.get(id);
    }
    
    isLoaded(id: string): boolean {
        return this.images.has(id) || this.data.has(id) || this.sounds.has(id);
    }
    
    isLoading(id: string): boolean {
        return this.loadingPromises.has(id);
    }
    
    getProgress(): number {
        const total = this.images.size + this.data.size + this.sounds.size + this.loadingPromises.size;
        const loaded = this.images.size + this.data.size + this.sounds.size;
        return total > 0 ? loaded / total : 1;
    }
    
    // Create a simple colored rectangle as placeholder for missing images
    createPlaceholderImage(width: number, height: number, color = '#ff00ff'): HTMLCanvasElement {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, width, height);
        return canvas;
    }
}