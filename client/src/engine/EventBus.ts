import type { EventBus as IEventBus } from '@shared';

export class EventBus implements IEventBus {
    private listeners = new Map<string, Array<(data?: unknown) => void>>();
    
    on(event: string, callback: (data?: unknown) => void): () => void {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event)!.push(callback);
        
        // Return unsubscribe function
        return () => {
            const callbacks = this.listeners.get(event);
            if (callbacks) {
                const index = callbacks.indexOf(callback);
                if (index > -1) {
                    callbacks.splice(index, 1);
                }
            }
        };
    }
    
    off(event: string, callback: (data?: unknown) => void): void {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }
    
    emit(event: string, data?: unknown): void {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            callbacks.forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`Error in event listener for '${event}':`, error);
                }
            });
        }
    }
    
    once(event: string, callback: (data?: unknown) => void): void {
        const onceCallback = (data?: unknown) => {
            callback(data);
            this.off(event, onceCallback);
        };
        this.on(event, onceCallback);
    }
    
    clear(): void {
        this.listeners.clear();
    }
    
    getListenerCount(event: string): number {
        const callbacks = this.listeners.get(event);
        return callbacks ? callbacks.length : 0;
    }
}