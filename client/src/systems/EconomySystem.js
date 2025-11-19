export class EconomySystem {
    constructor() {
        this.resources = new Map();
        this.transactions = [];
        this.listeners = new Map();
    }
    
    init(scene) {
        this.scene = scene;
        
        // Initialize default resources
        this.addResource('gold', 1000);
        this.addResource('wood', 100);
        this.addResource('stone', 50);
        this.addResource('food', 200);
    }
    
    update(deltaTime, scene) {
        // Passive resource generation
        const dt = deltaTime / 1000; // Convert to seconds
        
        // Example: Generate food over time
        this.addResource('food', dt * 0.1);
        
        // Process pending transactions
        this.processTransactions();
    }
    
    addResource(type, amount) {
        const current = this.resources.get(type) || 0;
        const newAmount = Math.max(0, current + amount);
        this.resources.set(type, newAmount);
        
        // Emit event
        if (scene && scene.eventBus) {
            scene.eventBus.emit('economy:resourceChanged', {
                type,
                amount: newAmount,
                delta: amount
            });
        }
        
        return newAmount;
    }
    
    removeResource(type, amount) {
        return this.addResource(type, -amount);
    }
    
    getResource(type) {
        return this.resources.get(type) || 0;
    }
    
    hasResources(costs) {
        for (const [type, amount] of Object.entries(costs)) {
            if (this.getResource(type) < amount) {
                return false;
            }
        }
        return true;
    }
    
    spendResources(costs) {
        if (!this.hasResources(costs)) {
            return false;
        }
        
        for (const [type, amount] of Object.entries(costs)) {
            this.removeResource(type, amount);
        }
        
        return true;
    }
    
    addTransaction(transaction) {
        this.transactions.push({
            id: Date.now() + Math.random(),
            timestamp: Date.now(),
            ...transaction,
            status: 'pending'
        });
    }
    
    processTransactions() {
        for (let i = this.transactions.length - 1; i >= 0; i--) {
            const transaction = this.transactions[i];
            
            if (transaction.status === 'pending') {
                if (this.processTransaction(transaction)) {
                    transaction.status = 'completed';
                } else {
                    transaction.status = 'failed';
                }
            }
            
            // Remove old transactions
            if (Date.now() - transaction.timestamp > 60000) { // 1 minute
                this.transactions.splice(i, 1);
            }
        }
    }
    
    processTransaction(transaction) {
        switch (transaction.type) {
            case 'purchase':
                return this.spendResources(transaction.cost);
            case 'sale':
                this.addResource(transaction.resource, transaction.amount);
                return true;
            case 'trade':
                if (this.spendResources(transaction.cost)) {
                    this.addResource(transaction.reward.type, transaction.reward.amount);
                    return true;
                }
                return false;
            default:
                return false;
        }
    }
    
    calculateTradeValue(fromResource, fromAmount, toResource) {
        // Simple exchange rate calculation
        const baseValues = {
            'gold': 1,
            'wood': 0.5,
            'stone': 0.8,
            'food': 0.3
        };
        
        const fromValue = (baseValues[fromResource] || 0.1) * fromAmount;
        const toValue = baseValues[toResource] || 0.1;
        
        return fromValue / toValue * 0.9; // 10% trade fee
    }
    
    onResourceChange(type, callback) {
        if (!this.listeners.has(type)) {
            this.listeners.set(type, []);
        }
        this.listeners.get(type).push(callback);
    }
    
    getResourceTypes() {
        return Array.from(this.resources.keys());
    }
    
    getAllResources() {
        return Object.fromEntries(this.resources);
    }
    
    getTransactionHistory(limit = 10) {
        return this.transactions
            .filter(t => t.status === 'completed')
            .slice(-limit);
    }
}