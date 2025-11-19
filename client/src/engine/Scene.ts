import type { Scene as IScene, Entity, Component, System } from '@shared';

export interface SpatialIndex {
    cellSize: number;
    index: Map<string, Set<string>>;
}

export interface EntityConfig {
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    sprite?: string;
    velocity?: { x: number; y: number };
    position?: { x: number; y: number };
    animation?: unknown;
    collider?: unknown;
    particle?: unknown;
    [key: string]: unknown;
}

export interface QueryResult {
    entity: Entity;
    components: Record<string, Component>;
}

export class Scene implements IScene {
    public entities = new Map<string, Entity>();
    public systems: System[] = [];
    private nextEntityId = 1;
    
    // Component stores
    private components = new Map<string, Map<string, Component>>();
    
    // Spatial indexing for performance
    private spatialIndex: SpatialIndex = {
        cellSize: 100,
        index: new Map()
    };
    
    createEntity(config: EntityConfig = {}): Entity {
        const entity: Entity = {
            id: (this.nextEntityId++).toString(),
            components: new Map()
        };
        
        this.entities.set(entity.id, entity);
        
        // Add components based on config
        if (config.position || config.x !== undefined || config.y !== undefined) {
            this.addComponent(entity.id, {
                type: 'position',
                data: {
                    x: config.x ?? config.position?.x ?? 0,
                    y: config.y ?? config.position?.y ?? 0
                }
            });
        }
        
        if (config.velocity) {
            this.addComponent(entity.id, {
                type: 'velocity',
                data: config.velocity
            });
        }
        
        if (config.sprite || config.width !== undefined || config.height !== undefined) {
            this.addComponent(entity.id, {
                type: 'render',
                data: {
                    width: config.width ?? 64,
                    height: config.height ?? 64,
                    sprite: config.sprite
                }
            });
        }
        
        if (config.animation) {
            this.addComponent(entity.id, {
                type: 'animation',
                data: config.animation
            });
        }
        
        if (config.collider) {
            this.addComponent(entity.id, {
                type: 'collider',
                data: config.collider
            });
        }
        
        if (config.particle) {
            this.addComponent(entity.id, {
                type: 'particle',
                data: config.particle
            });
        }
        
        return entity;
    }
    
    removeEntity(entityId: string): void {
        const entity = this.entities.get(entityId);
        if (entity) {
            // Remove all components
            for (const componentType of entity.components.keys()) {
                this.removeComponent(entityId, componentType);
            }
            
            // Remove entity
            this.entities.delete(entityId);
        }
    }
    
    addComponent(entityId: string, component: Component): void {
        const entity = this.entities.get(entityId);
        if (!entity) return;
        
        // Initialize component store if needed
        if (!this.components.has(component.type)) {
            this.components.set(component.type, new Map());
        }
        
        // Add component
        this.components.get(component.type)!.set(entityId, component);
        entity.components.set(component.type, component);
    }
    
    removeComponent(entityId: string, componentType: string): void {
        const entity = this.entities.get(entityId);
        if (!entity) return;
        
        const componentStore = this.components.get(componentType);
        if (componentStore) {
            componentStore.delete(entityId);
            entity.components.delete(componentType);
        }
    }
    
    getComponent<T extends Component>(entityId: string, componentType: string): T | undefined {
        const componentStore = this.components.get(componentType);
        return componentStore ? componentStore.get(entityId) as T : undefined;
    }
    
    hasComponent(entityId: string, componentType: string): boolean {
        const entity = this.entities.get(entityId);
        return entity ? entity.components.has(componentType) : false;
    }
    
    getEntitiesWithComponent(componentType: string): Entity[] {
        const componentStore = this.components.get(componentType);
        if (!componentStore) return [];
        
        return Array.from(componentStore.keys()).map(entityId => this.entities.get(entityId)!);
    }
    
    getEntitiesWithComponents(componentTypes: string[]): Entity[] {
        return Array.from(this.entities.values()).filter(entity => {
            return componentTypes.every(type => entity.components.has(type));
        });
    }
    
    queryComponents(componentTypes: string[]): Entity[] {
        return Array.from(this.entities.values()).filter(entity => {
            return componentTypes.every(type => entity.components.has(type));
        });
    }
    
    addSystem(system: System): void {
        this.systems.push(system);
        system.init(this);
    }
    
    removeSystem(systemName: string): void {
        const index = this.systems.findIndex(system => system.name === systemName);
        if (index > -1) {
            this.systems.splice(index, 1);
        }
    }
    
    update(deltaTime: number): void {
        // Update all systems
        for (const system of this.systems) {
            system.update(deltaTime, this);
        }
        
        // Update spatial index
        this.updateSpatialIndex();
    }
    
    render(ctx: CanvasRenderingContext2D, assetLoader: unknown, alpha = 1.0): void {
        // Render all systems
        for (const system of this.systems) {
            if (system.render) {
                system.render(ctx, this, alpha);
            }
        }
    }
    
    private updateSpatialIndex(): void {
        // Clear spatial index
        this.spatialIndex.index.clear();
        
        // Index entities with position components
        const positionStore = this.components.get('position');
        if (positionStore) {
            for (const [entityId, position] of positionStore) {
                const posData = position.data as { x: number; y: number };
                const cellX = Math.floor(posData.x / this.spatialIndex.cellSize);
                const cellY = Math.floor(posData.y / this.spatialIndex.cellSize);
                const cellKey = `${cellX},${cellY}`;
                
                if (!this.spatialIndex.index.has(cellKey)) {
                    this.spatialIndex.index.set(cellKey, new Set());
                }
                
                this.spatialIndex.index.get(cellKey)!.add(entityId);
            }
        }
    }
    
    getEntitiesInRegion(x: number, y: number, width: number, height: number): Entity[] {
        const entities = new Set<string>();
        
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
        
        return Array.from(entities).map(entityId => this.entities.get(entityId)!);
    }
    
    findEntities(predicate: (entity: Entity) => boolean): Entity[] {
        return Array.from(this.entities.values()).filter(predicate);
    }
    
    findEntity(predicate: (entity: Entity) => boolean): Entity | undefined {
        return Array.from(this.entities.values()).find(predicate);
    }
    
    getEntityCount(): number {
        return this.entities.size;
    }
    
    getSystem(systemName: string): System | undefined {
        return this.systems.find(system => system.name === systemName);
    }
    
    clear(): void {
        this.entities.clear();
        this.components.clear();
        this.spatialIndex.index.clear();
        this.nextEntityId = 1;
    }
    
    // Query helpers
    queryComponentsDetailed(componentTypes: string[]): QueryResult[] {
        const result: QueryResult[] = [];
        
        for (const entity of this.entities.values()) {
            const components: Record<string, Component> = {};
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
    serialize(): { entities: any[], nextEntityId: number } {
        const data = {
            entities: [] as any[],
            nextEntityId: this.nextEntityId
        };
        
        for (const entity of this.entities.values()) {
            const entityData: any = {
                id: entity.id,
                components: {}
            };
            
            for (const [componentType, component] of entity.components) {
                entityData.components[componentType] = component;
            }
            
            data.entities.push(entityData);
        }
        
        return data;
    }
    
    deserialize(data: { entities: any[], nextEntityId: number }): void {
        this.clear();
        this.nextEntityId = data.nextEntityId;
        
        for (const entityData of data.entities) {
            const entity: Entity = {
                id: entityData.id,
                components: new Map()
            };
            
            this.entities.set(entity.id, entity);
            
            for (const [componentType, componentData] of Object.entries(entityData.components)) {
                this.addComponent(entity.id, componentData as Component);
            }
        }
    }
}