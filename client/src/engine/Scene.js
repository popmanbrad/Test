export class Scene {
    constructor() {
        this.entities = new Map();
        this.systems = [];
        this.nextEntityId = 1;
        
        // Component stores
        this.components = new Map();
        
        // Spatial indexing for performance
        this.spatialIndex = {
            cellSize: 100,
            index: new Map()
        };
    }
    
    createEntity(config = {}) {
        const entity = {
            id: this.nextEntityId++,
            components: new Set(),
            ...config
        };
        
        this.entities.set(entity.id, entity);
        
        // Add components based on config
        if (config.position) {
            this.addComponent(entity.id, 'position', config.position);
        }
        if (config.velocity) {
            this.addComponent(entity.id, 'velocity', config.velocity);
        }
        if (config.sprite) {
            this.addComponent(entity.id, 'sprite', config.sprite);
        }
        if (config.animation) {
            this.addComponent(entity.id, 'animation', config.animation);
        }
        if (config.collider) {
            this.addComponent(entity.id, 'collider', config.collider);
        }
        if (config.particle) {
            this.addComponent(entity.id, 'particle', config.collider);
        }
        
        return entity;
    }
    
    removeEntity(entityId) {
        const entity = this.entities.get(entityId);
        if (entity) {
            // Remove all components
            entity.components.forEach(componentType => {
                this.removeComponent(entityId, componentType);
            });
            
            // Remove entity
            this.entities.delete(entityId);
        }
    }
    
    addComponent(entityId, componentType, data) {
        const entity = this.entities.get(entityId);
        if (!entity) return false;
        
        // Initialize component store if needed
        if (!this.components.has(componentType)) {
            this.components.set(componentType, new Map());
        }
        
        // Add component
        this.components.get(componentType).set(entityId, data);
        entity.components.add(componentType);
        
        return true;
    }
    
    removeComponent(entityId, componentType) {
        const entity = this.entities.get(entityId);
        if (!entity) return false;
        
        const componentStore = this.components.get(componentType);
        if (componentStore) {
            componentStore.delete(entityId);
            entity.components.delete(componentType);
        }
        
        return true;
    }
    
    getComponent(entityId, componentType) {
        const componentStore = this.components.get(componentType);
        return componentStore ? componentStore.get(entityId) : null;
    }
    
    hasComponent(entityId, componentType) {
        const entity = this.entities.get(entityId);
        return entity ? entity.components.has(componentType) : false;
    }
    
    getEntitiesWithComponent(componentType) {
        const componentStore = this.components.get(componentType);
        if (!componentStore) return [];
        
        return Array.from(componentStore.keys()).map(entityId => this.entities.get(entityId));
    }
    
    getEntitiesWithComponents(componentTypes) {
        return Array.from(this.entities.values()).filter(entity => {
            return componentTypes.every(type => entity.components.has(type));
        });
    }
    
    addSystem(system) {
        this.systems.push(system);
        if (system.init) {
            system.init(this);
        }
    }
    
    removeSystem(system) {
        const index = this.systems.indexOf(system);
        if (index > -1) {
            this.systems.splice(index, 1);
            if (system.cleanup) {
                system.cleanup();
            }
        }
    }
    
    update(deltaTime) {
        // Update all systems
        for (const system of this.systems) {
            if (system.update) {
                system.update(deltaTime, this);
            }
        }
        
        // Update spatial index
        this.updateSpatialIndex();
    }
    
    render(ctx, assetLoader, alpha = 1.0) {
        // Render all systems
        for (const system of this.systems) {
            if (system.render) {
                system.render(ctx, assetLoader, this, alpha);
            }
        }
    }
    
    updateSpatialIndex() {
        // Clear spatial index
        this.spatialIndex.index.clear();
        
        // Index entities with position components
        const positionStore = this.components.get('position');
        if (positionStore) {
            for (const [entityId, position] of positionStore) {
                const cellX = Math.floor(position.x / this.spatialIndex.cellSize);
                const cellY = Math.floor(position.y / this.spatialIndex.cellSize);
                const cellKey = `${cellX},${cellY}`;
                
                if (!this.spatialIndex.index.has(cellKey)) {
                    this.spatialIndex.index.set(cellKey, new Set());
                }
                
                this.spatialIndex.index.get(cellKey).add(entityId);
            }
        }
    }
    
    getEntitiesInRegion(x, y, width, height) {
        const entities = new Set();
        
        const startX = Math.floor(x / this.spatialIndex.cellSize);
        const startY = Math.floor(y / this.spatialIndex.cellSize);
        const endX = Math.floor((x + width) / this.spatialIndex.cellSize);
        const endY = Math.floor((y + height) / this.spatialIndex.cellSize);
        
        for (let cellX = startX; cellX <= endX; cellX++) {
            for (let cellY = startY; cellY <= endY; cellY++) {
                const cellKey = `${cellX},${cellY}`;
                const cellEntities = this.spatialIndex.index.get(cellKey);
                if (cellEntities) {
                    cellEntities.forEach(entityId => entities.add(entityId));
                }
            }
        }
        
        return Array.from(entities).map(entityId => this.entities.get(entityId));
    }
    
    findEntities(predicate) {
        return Array.from(this.entities.values()).filter(predicate);
    }
    
    findEntity(predicate) {
        return Array.from(this.entities.values()).find(predicate);
    }
    
    getEntityCount() {
        return this.entities.size;
    }
    
    getSystem(systemName) {
        for (const system of this.systems) {
            if (system.constructor.name === systemName) {
                return system;
            }
        }
        return null;
    }
    
    clear() {
        this.entities.clear();
        this.components.clear();
        this.spatialIndex.index.clear();
        this.nextEntityId = 1;
    }
    
    // Query helpers
    queryComponents(componentTypes) {
        const result = [];
        
        for (const entity of this.entities.values()) {
            const components = {};
            let hasAllComponents = true;
            
            for (const componentType of componentTypes) {
                const component = this.getComponent(entity.id, componentType);
                if (component) {
                    components[componentType] = component;
                } else {
                    hasAllComponents = false;
                    break;
                }
            }
            
            if (hasAllComponents) {
                result.push({
                    entity,
                    components
                });
            }
        }
        
        return result;
    }
    
    // Serialization helpers
    serialize() {
        const data = {
            entities: [],
            nextEntityId: this.nextEntityId
        };
        
        for (const entity of this.entities.values()) {
            const entityData = {
                id: entity.id,
                components: {}
            };
            
            for (const componentType of entity.components) {
                const component = this.getComponent(entity.id, componentType);
                entityData.components[componentType] = component;
            }
            
            data.entities.push(entityData);
        }
        
        return data;
    }
    
    deserialize(data) {
        this.clear();
        this.nextEntityId = data.nextEntityId;
        
        for (const entityData of data.entities) {
            const entity = {
                id: entityData.id,
                components: new Set()
            };
            
            this.entities.set(entity.id, entity);
            
            for (const [componentType, componentData] of Object.entries(entityData.components)) {
                this.addComponent(entity.id, componentType, componentData);
            }
        }
    }
}