export class AISystem {
    constructor() {
        this.aiComponents = new Map();
        this.behaviors = new Map();
        this.decisionTrees = new Map();
    }
    
    init(scene) {
        this.scene = scene;
        
        // Register default behaviors
        this.registerBehavior('wander', this.wanderBehavior.bind(this));
        this.registerBehavior('follow', this.followBehavior.bind(this));
        this.registerBehavior('flee', this.fleeBehavior.bind(this));
        this.registerBehavior('patrol', this.patrolBehavior.bind(this));
    }
    
    update(deltaTime, scene) {
        const dt = deltaTime / 1000; // Convert to seconds
        
        // Get all entities with AI components
        const entities = scene.queryComponents(['ai', 'position', 'velocity']);
        
        for (const { entity, components } of entities) {
            const { ai, position, velocity } = components;
            
            // Update AI timer
            ai.thinkTimer += dt;
            
            // Process AI decisions
            if (ai.thinkTimer >= ai.thinkInterval) {
                ai.thinkTimer = 0;
                this.processAI(entity, ai, position, velocity, dt);
            }
        }
    }
    
    processAI(entity, ai, position, velocity, dt) {
        // Execute current behavior
        if (ai.currentBehavior) {
            const behavior = this.behaviors.get(ai.currentBehavior);
            if (behavior) {
                behavior(entity, ai, position, velocity, dt);
            }
        }
        
        // Decision tree processing
        if (ai.decisionTree) {
            const tree = this.decisionTrees.get(ai.decisionTree);
            if (tree) {
                const decision = this.evaluateDecisionTree(tree, entity, ai);
                if (decision && decision !== ai.currentBehavior) {
                    ai.currentBehavior = decision;
                    ai.behaviorTimer = 0;
                }
            }
        }
    }
    
    registerBehavior(name, behaviorFn) {
        this.behaviors.set(name, behaviorFn);
    }
    
    registerDecisionTree(name, tree) {
        this.decisionTrees.set(name, tree);
    }
    
    // Default behaviors
    wanderBehavior(entity, ai, position, velocity, dt) {
        ai.behaviorTimer += dt;
        
        // Change direction periodically
        if (ai.behaviorTimer >= ai.wanderInterval || 2) {
            ai.behaviorTimer = 0;
            const angle = Math.random() * Math.PI * 2;
            const speed = ai.wanderSpeed || 50;
            
            velocity.x = Math.cos(angle) * speed;
            velocity.y = Math.sin(angle) * speed;
        }
    }
    
    followBehavior(entity, ai, position, velocity, dt) {
        if (!ai.target) return;
        
        const targetPos = this.scene.getComponent(ai.target, 'position');
        if (!targetPos) return;
        
        // Calculate direction to target
        const dx = targetPos.x - position.x;
        const dy = targetPos.y - position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > ai.followDistance || 50) {
            const speed = ai.followSpeed || 100;
            velocity.x = (dx / distance) * speed;
            velocity.y = (dy / distance) * speed;
        } else {
            velocity.x = 0;
            velocity.y = 0;
        }
    }
    
    fleeBehavior(entity, ai, position, velocity, dt) {
        if (!ai.target) return;
        
        const targetPos = this.scene.getComponent(ai.target, 'position');
        if (!targetPos) return;
        
        // Calculate direction away from target
        const dx = position.x - targetPos.x;
        const dy = position.y - targetPos.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < ai.fleeDistance || 200) {
            const speed = ai.fleeSpeed || 150;
            velocity.x = (dx / distance) * speed;
            velocity.y = (dy / distance) * speed;
        } else {
            // Switch to wander when safe
            ai.currentBehavior = 'wander';
        }
    }
    
    patrolBehavior(entity, ai, position, velocity, dt) {
        if (!ai.patrolPoints || ai.patrolPoints.length === 0) {
            ai.currentBehavior = 'wander';
            return;
        }
        
        ai.behaviorTimer += dt;
        
        // Get current target point
        const targetPoint = ai.patrolPoints[ai.currentPatrolIndex || 0];
        const dx = targetPoint.x - position.x;
        const dy = targetPoint.y - position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < ai.patrolThreshold || 20) {
            // Reached point, move to next
            ai.currentPatrolIndex = (ai.currentPatrolIndex + 1) % ai.patrolPoints.length;
        } else {
            // Move towards current point
            const speed = ai.patrolSpeed || 80;
            velocity.x = (dx / distance) * speed;
            velocity.y = (dy / distance) * speed;
        }
    }
    
    evaluateDecisionTree(tree, entity, ai) {
        for (const condition of tree) {
            if (this.evaluateCondition(condition, entity, ai)) {
                return condition.action;
            }
        }
        return tree.defaultAction || 'wander';
    }
    
    evaluateCondition(condition, entity, ai) {
        switch (condition.type) {
            case 'health':
                // Would need health component
                return false;
            case 'distance':
                if (!condition.target) return false;
                const targetPos = this.scene.getComponent(condition.target, 'position');
                const entityPos = this.scene.getComponent(entity.id, 'position');
                if (!targetPos || !entityPos) return false;
                
                const distance = Math.sqrt(
                    Math.pow(targetPos.x - entityPos.x, 2) +
                    Math.pow(targetPos.y - entityPos.y, 2)
                );
                return this.compareValue(distance, condition.operator, condition.value);
            case 'random':
                return Math.random() < condition.value;
            case 'timer':
                return ai.behaviorTimer >= condition.value;
            default:
                return false;
        }
    }
    
    compareValue(actual, operator, expected) {
        switch (operator) {
            case '<': return actual < expected;
            case '<=': return actual <= expected;
            case '>': return actual > expected;
            case '>=': return actual >= expected;
            case '==': return actual === expected;
            case '!=': return actual !== expected;
            default: return false;
        }
    }
    
    // Helper methods for creating AI components
    createWanderAI(config = {}) {
        return {
            currentBehavior: 'wander',
            thinkInterval: config.thinkInterval || 0.5,
            thinkTimer: 0,
            behaviorTimer: 0,
            wanderSpeed: config.speed || 50,
            wanderInterval: config.interval || 2
        };
    }
    
    createFollowAI(target, config = {}) {
        return {
            currentBehavior: 'follow',
            target: target,
            thinkInterval: config.thinkInterval || 0.3,
            thinkTimer: 0,
            behaviorTimer: 0,
            followSpeed: config.speed || 100,
            followDistance: config.distance || 50
        };
    }
    
    createPatrolAI(points, config = {}) {
        return {
            currentBehavior: 'patrol',
            patrolPoints: points,
            currentPatrolIndex: 0,
            thinkInterval: config.thinkInterval || 0.2,
            thinkTimer: 0,
            behaviorTimer: 0,
            patrolSpeed: config.speed || 80,
            patrolThreshold: config.threshold || 20
        };
    }
}