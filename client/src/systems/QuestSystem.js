export class QuestSystem {
    constructor() {
        this.quests = new Map();
        this.activeQuests = new Map();
        this.completedQuests = new Map();
        this.questDefinitions = new Map();
        this.listeners = new Map();
    }
    
    init(scene) {
        this.scene = scene;
        
        // Register default quests
        this.registerQuestDefinition('collect_fish', {
            title: 'Fish Collection',
            description: 'Collect 10 fish for the village',
            objectives: [
                {
                    type: 'collect',
                    target: 'fish',
                    required: 10,
                    current: 0
                }
            ],
            rewards: {
                gold: 100,
                experience: 50
            }
        });
        
        this.registerQuestDefinition('explore_area', {
            title: 'Explore the Waters',
            description: 'Visit different areas of the map',
            objectives: [
                {
                    type: 'visit',
                    target: 'area_north',
                    required: 1,
                    current: 0
                },
                {
                    type: 'visit',
                    target: 'area_south',
                    required: 1,
                    current: 0
                }
            ],
            rewards: {
                gold: 50,
                experience: 25
            }
        });
    }
    
    update(deltaTime, scene) {
        const dt = deltaTime / 1000;
        
        // Update quest timers and check conditions
        for (const [questId, quest] of this.activeQuests) {
            this.updateQuest(questId, quest, dt);
        }
    }
    
    registerQuestDefinition(id, definition) {
        this.questDefinitions.set(id, {
            id,
            ...definition,
            status: 'available'
        });
    }
    
    startQuest(questId) {
        const definition = this.questDefinitions.get(questId);
        if (!definition) {
            console.error(`Quest definition not found: ${questId}`);
            return false;
        }
        
        if (this.activeQuests.has(questId) || this.completedQuests.has(questId)) {
            console.warn(`Quest already active or completed: ${questId}`);
            return false;
        }
        
        // Create active quest instance
        const quest = {
            id: questId,
            title: definition.title,
            description: definition.description,
            objectives: definition.objectives.map(obj => ({ ...obj })),
            rewards: definition.rewards,
            startTime: Date.now(),
            status: 'active'
        };
        
        this.activeQuests.set(questId, quest);
        
        // Emit event
        if (this.scene && this.scene.eventBus) {
            this.scene.eventBus.emit('quest:started', { questId, quest });
        }
        
        return true;
    }
    
    completeQuest(questId) {
        const quest = this.activeQuests.get(questId);
        if (!quest) {
            console.error(`Active quest not found: ${questId}`);
            return false;
        }
        
        // Check if all objectives are complete
        const allComplete = quest.objectives.every(obj => 
            obj.current >= obj.required
        );
        
        if (!allComplete) {
            console.warn(`Quest objectives not complete: ${questId}`);
            return false;
        }
        
        // Move to completed
        quest.status = 'completed';
        quest.completionTime = Date.now();
        
        this.completedQuests.set(questId, quest);
        this.activeQuests.delete(questId);
        
        // Grant rewards
        this.grantQuestRewards(quest);
        
        // Emit event
        if (this.scene && this.scene.eventBus) {
            this.scene.eventBus.emit('quest:completed', { questId, quest });
        }
        
        return true;
    }
    
    updateQuest(questId, quest, dt) {
        // Check quest-specific conditions
        for (const objective of quest.objectives) {
            if (objective.current >= objective.required) {
                continue; // Already complete
            }
            
            // Update objective based on type
            this.updateObjective(questId, objective, dt);
        }
        
        // Auto-complete if all objectives done
        if (quest.objectives.every(obj => obj.current >= obj.required)) {
            this.completeQuest(questId);
        }
    }
    
    updateObjective(questId, objective, dt) {
        switch (objective.type) {
            case 'collect':
                // Updated through collectItem method
                break;
            case 'visit':
                // Updated through visitLocation method
                break;
            case 'timer':
                objective.current += dt;
                break;
            case 'kill':
                // Updated through killEntity method
                break;
        }
    }
    
    collectItem(itemType, amount = 1) {
        for (const [questId, quest] of this.activeQuests) {
            for (const objective of quest.objectives) {
                if (objective.type === 'collect' && objective.target === itemType) {
                    objective.current = Math.min(objective.current + amount, objective.required);
                    
                    // Emit progress event
                    if (this.scene && this.scene.eventBus) {
                        this.scene.eventBus.emit('quest:progress', {
                            questId,
                            objective: objective.type,
                            current: objective.current,
                            required: objective.required
                        });
                    }
                }
            }
        }
    }
    
    visitLocation(locationId) {
        for (const [questId, quest] of this.activeQuests) {
            for (const objective of quest.objectives) {
                if (objective.type === 'visit' && objective.target === locationId) {
                    objective.current = Math.min(objective.current + 1, objective.required);
                    
                    // Emit progress event
                    if (this.scene && this.scene.eventBus) {
                        this.scene.eventBus.emit('quest:progress', {
                            questId,
                            objective: objective.type,
                            current: objective.current,
                            required: objective.required
                        });
                    }
                }
            }
        }
    }
    
    killEntity(entityType, amount = 1) {
        for (const [questId, quest] of this.activeQuests) {
            for (const objective of quest.objectives) {
                if (objective.type === 'kill' && objective.target === entityType) {
                    objective.current = Math.min(objective.current + amount, objective.required);
                    
                    // Emit progress event
                    if (this.scene && this.scene.eventBus) {
                        this.scene.eventBus.emit('quest:progress', {
                            questId,
                            objective: objective.type,
                            current: objective.current,
                            required: objective.required
                        });
                    }
                }
            }
        }
    }
    
    grantQuestRewards(quest) {
        if (!quest.rewards) return;
        
        // Get economy system if available
        const economySystem = this.scene.getSystem ? this.scene.getSystem('EconomySystem') : null;
        
        for (const [rewardType, amount] of Object.entries(quest.rewards)) {
            if (economySystem && economySystem.addResource) {
                economySystem.addResource(rewardType, amount);
            }
            
            // Emit reward event
            if (this.scene && this.scene.eventBus) {
                this.scene.eventBus.emit('quest:reward', {
                    questId: quest.id,
                    type: rewardType,
                    amount
                });
            }
        }
    }
    
    getActiveQuests() {
        return Array.from(this.activeQuests.values());
    }
    
    getCompletedQuests() {
        return Array.from(this.completedQuests.values());
    }
    
    getAvailableQuests() {
        return Array.from(this.questDefinitions.values())
            .filter(def => 
                !this.activeQuests.has(def.id) && 
                !this.completedQuests.has(def.id)
            );
    }
    
    getQuest(questId) {
        return this.activeQuests.get(questId) || 
               this.completedQuests.get(questId) || 
               this.questDefinitions.get(questId);
    }
    
    getQuestProgress(questId) {
        const quest = this.activeQuests.get(questId);
        if (!quest) return null;
        
        const totalObjectives = quest.objectives.length;
        const completedObjectives = quest.objectives.filter(obj => 
            obj.current >= obj.required
        ).length;
        
        return {
            total: totalObjectives,
            completed: completedObjectives,
            percentage: (completedObjectives / totalObjectives) * 100,
            objectives: quest.objectives.map(obj => ({
                type: obj.type,
                target: obj.target,
                current: obj.current,
                required: obj.required,
                complete: obj.current >= obj.required
            }))
        };
    }
    
    onQuestProgress(callback) {
        if (this.scene && this.scene.eventBus) {
            return this.scene.eventBus.on('quest:progress', callback);
        }
    }
    
    onQuestCompleted(callback) {
        if (this.scene && this.scene.eventBus) {
            return this.scene.eventBus.on('quest:completed', callback);
        }
    }
}