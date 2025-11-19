import type { System, Scene } from '@shared';

export interface AIState {
    name: string;
    update: (deltaTime: number, entityId: string, scene: Scene, aiSystem: AISystem) => void;
}

export interface BehaviorTree {
    root: BehaviorNode;
}

export interface BehaviorNode {
    execute: (entityId: string, scene: Scene, aiSystem: AISystem) => 'success' | 'failure' | 'running';
}

export class AISystem implements System {
    name = 'aiSystem';
    private aiStates = new Map<string, AIState>();
    private behaviorTrees = new Map<string, BehaviorTree>();
    
    init(scene: Scene): void {
        // Initialize AI system
    }
    
    update(deltaTime: number, scene: Scene): void {
        const entities = scene.queryComponents(['ai']);
        
        for (const entity of entities) {
            const ai = scene.getComponent(entity.id, 'ai');
            if (!ai) continue;
            
            const aiData = ai.data as { stateName?: string; behaviorTree?: string };
            
            // Update AI state
            if (aiData.stateName) {
                const state = this.aiStates.get(aiData.stateName);
                if (state) {
                    state.update(deltaTime, entity.id, scene, this);
                }
            }
            
            // Update behavior tree
            if (aiData.behaviorTree) {
                const tree = this.behaviorTrees.get(aiData.behaviorTree);
                if (tree) {
                    tree.root.execute(entity.id, scene, this);
                }
            }
        }
    }
    
    render(ctx: CanvasRenderingContext2D, scene: Scene, alpha: number): void {
        // AI system typically doesn't render, but could show debug info
    }
    
    // AI state management
    registerState(name: string, state: AIState): void {
        this.aiStates.set(name, state);
    }
    
    setEntityState(scene: Scene, entityId: string, stateName: string): void {
        const ai = scene.getComponent(entity.id, 'ai');
        if (ai) {
            const aiData = ai.data as { stateName?: string };
            aiData.stateName = stateName;
        }
    }
    
    // Behavior tree management
    registerBehaviorTree(name: string, tree: BehaviorTree): void {
        this.behaviorTrees.set(name, tree);
    }
    
    setEntityBehaviorTree(scene: Scene, entityId: string, treeName: string): void {
        const ai = scene.getComponent(entity.id, 'ai');
        if (ai) {
            const aiData = ai.data as { behaviorTree?: string };
            aiData.behaviorTree = treeName;
        }
    }
    
    // Utility methods for AI behaviors
    getDistance(entity1Id: string, entity2Id: string, scene: Scene): number {
        const pos1 = scene.getComponent(entity1Id, 'position');
        const pos2 = scene.getComponent(entity2Id, 'position');
        
        if (!pos1 || !pos2) return Infinity;
        
        const pos1Data = pos1.data as { x: number; y: number };
        const pos2Data = pos2.data as { x: number; y: number };
        
        const dx = pos2Data.x - pos1Data.x;
        const dy = pos2Data.y - pos1Data.y;
        
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    findNearestEntity(fromEntityId: string, targetTypes: string[], maxDistance: number, scene: Scene): string | null {
        const fromPos = scene.getComponent(fromEntityId, 'position');
        if (!fromPos) return null;
        
        let nearestEntity: string | null = null;
        let nearestDistance = maxDistance;
        
        const fromPosData = fromPos.data as { x: number; y: number };
        
        for (const entity of scene.entities.values()) {
            if (entity.id === fromEntityId) continue;
            
            // Check if entity has any of the target components
            const hasTargetType = targetTypes.some(type => scene.hasComponent(entity.id, type));
            if (!hasTargetType) continue;
            
            const distance = this.getDistance(fromEntityId, entity.id, scene);
            if (distance < nearestDistance) {
                nearestDistance = distance;
                nearestEntity = entity.id;
            }
        }
        
        return nearestEntity;
    }
    
    moveTowards(entityId: string, targetX: number, targetY: number, speed: number, deltaTime: number, scene: Scene): void {
        const position = scene.getComponent(entityId, 'position');
        const velocity = scene.getComponent(entityId, 'velocity');
        
        if (!position || !velocity) return;
        
        const posData = position.data as { x: number; y: number };
        const velData = velocity.data as { x: number; y: number };
        
        const dx = targetX - posData.x;
        const dy = targetY - posData.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            velData.x = (dx / distance) * speed;
            velData.y = (dy / distance) * speed;
        } else {
            velData.x = 0;
            velData.y = 0;
        }
    }
}