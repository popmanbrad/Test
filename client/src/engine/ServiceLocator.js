export class ServiceLocator {
    constructor() {
        this.services = new Map();
    }
    
    register(name, service) {
        if (this.services.has(name)) {
            console.warn(`Service '${name}' is already registered. Overwriting.`);
        }
        this.services.set(name, service);
    }
    
    get(name) {
        const service = this.services.get(name);
        if (!service) {
            throw new Error(`Service '${name}' is not registered.`);
        }
        return service;
    }
    
    has(name) {
        return this.services.has(name);
    }
    
    remove(name) {
        return this.services.delete(name);
    }
    
    clear() {
        this.services.clear();
    }
    
    // Convenience methods for common engine services
    getEngine() {
        return this.get('engine');
    }
    
    getScene() {
        return this.get('scene');
    }
    
    getEventBus() {
        return this.get('eventBus');
    }
    
    getAssetLoader() {
        return this.get('assetLoader');
    }
    
    getInputManager() {
        return this.get('inputManager');
    }
    
    getCamera() {
        return this.get('camera');
    }
    
    getDebugOverlay() {
        return this.get('debugOverlay');
    }
    
    // System-specific getters
    getEconomySystem() {
        return this.get('economySystem');
    }
    
    getAISystem() {
        return this.get('aiSystem');
    }
    
    getQuestSystem() {
        return this.get('questSystem');
    }
    
    getPhysicsSystem() {
        return this.get('physicsSystem');
    }
    
    getUISystem() {
        return this.get('uiSystem');
    }
    
    getEnvironmentSystem() {
        return this.get('environmentSystem');
    }
}

// Global instance
export const serviceLocator = new ServiceLocator();