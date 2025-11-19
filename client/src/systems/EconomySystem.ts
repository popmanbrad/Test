import type { System, Scene } from '@shared';

export interface Resource {
    type: string;
    amount: number;
}

export interface Transaction {
    from: string;
    to: string;
    resource: string;
    amount: number;
    timestamp: number;
}

export class EconomySystem implements System {
    name = 'economySystem';
    private resources = new Map<string, Map<string, number>>();
    private transactions: Transaction[] = [];
    
    init(scene: Scene): void {
        // Initialize economy system
    }
    
    update(deltaTime: number, scene: Scene): void {
        // Update economy logic
        // Process pending transactions, generate resources, etc.
    }
    
    render(ctx: CanvasRenderingContext2D, scene: Scene, alpha: number): void {
        // Economy system typically doesn't render
    }
    
    // Resource management
    addResource(entityId: string, resourceType: string, amount: number): void {
        if (!this.resources.has(entityId)) {
            this.resources.set(entityId, new Map());
        }
        
        const entityResources = this.resources.get(entityId)!;
        const currentAmount = entityResources.get(resourceType) || 0;
        entityResources.set(resourceType, currentAmount + amount);
    }
    
    removeResource(entityId: string, resourceType: string, amount: number): boolean {
        if (!this.resources.has(entityId)) {
            return false;
        }
        
        const entityResources = this.resources.get(entityId)!;
        const currentAmount = entityResources.get(resourceType) || 0;
        
        if (currentAmount < amount) {
            return false;
        }
        
        entityResources.set(resourceType, currentAmount - amount);
        return true;
    }
    
    getResource(entityId: string, resourceType: string): number {
        if (!this.resources.has(entityId)) {
            return 0;
        }
        
        return this.resources.get(entityId)!.get(resourceType) || 0;
    }
    
    getAllResources(entityId: string): Map<string, number> {
        return this.resources.get(entityId) || new Map();
    }
    
    // Transaction management
    transferResource(fromEntityId: string, toEntityId: string, resourceType: string, amount: number): boolean {
        if (!this.removeResource(fromEntityId, resourceType, amount)) {
            return false;
        }
        
        this.addResource(toEntityId, resourceType, amount);
        
        // Record transaction
        const transaction: Transaction = {
            from: fromEntityId,
            to: toEntityId,
            resource: resourceType,
            amount,
            timestamp: Date.now()
        };
        
        this.transactions.push(transaction);
        return true;
    }
    
    getTransactionHistory(): Transaction[] {
        return [...this.transactions];
    }
    
    clearTransactionHistory(): void {
        this.transactions = [];
    }
    
    // Economy events
    generateResources(entityId: string, resources: { type: string; amount: number }[]): void {
        for (const resource of resources) {
            this.addResource(entityId, resource.type, resource.amount);
        }
    }
    
    consumeResources(entityId: string, resources: { type: string; amount: number }[]): boolean {
        // Check if entity has enough resources
        for (const resource of resources) {
            if (this.getResource(entityId, resource.type) < resource.amount) {
                return false;
            }
        }
        
        // Consume resources
        for (const resource of resources) {
            this.removeResource(entityId, resource.type, resource.amount);
        }
        
        return true;
    }
}