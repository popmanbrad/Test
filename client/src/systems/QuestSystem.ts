import type { System, Scene } from '@shared';

export interface QuestObjective {
    id: string;
    description: string;
    type: 'kill' | 'collect' | 'reach' | 'custom';
    target?: string;
    amount?: number;
    current?: number;
    completed: boolean;
    checkCompletion?: (entityId: string, scene: Scene, data?: any) => boolean;
}

export interface Quest {
    id: string;
    name: string;
    description: string;
    objectives: QuestObjective[];
    rewards: QuestReward[];
    prerequisites: string[];
    isActive: boolean;
    isCompleted: boolean;
    timeLimit?: number;
    startTime?: number;
}

export interface QuestReward {
    type: 'resource' | 'item' | 'experience' | 'custom';
    id: string;
    amount?: number;
    data?: any;
}

export class QuestSystem implements System {
    name = 'questSystem';
    private quests = new Map<string, Quest>();
    private entityQuests = new Map<string, Set<string>>();
    
    init(scene: Scene): void {
        // Initialize quest system
    }
    
    update(deltaTime: number, scene: Scene): void {
        // Update quest timers and check completions
        for (const [entityId, questIds] of this.entityQuests) {
            for (const questId of questIds) {
                const quest = this.quests.get(questId);
                if (!quest || !quest.isActive || quest.isCompleted) continue;
                
                // Check time limit
                if (quest.timeLimit && quest.startTime) {
                    const elapsed = Date.now() - quest.startTime;
                    if (elapsed > quest.timeLimit) {
                        this.failQuest(entityId, questId);
                        continue;
                    }
                }
                
                // Check objectives
                this.checkQuestObjectives(entityId, quest, scene);
            }
        }
    }
    
    render(ctx: CanvasRenderingContext2D, scene: Scene, alpha: number): void {
        // Quest system typically doesn't render
    }
    
    // Quest management
    createQuest(quest: Omit<Quest, 'isActive' | 'isCompleted'>): Quest {
        const fullQuest: Quest = {
            ...quest,
            isActive: false,
            isCompleted: false
        };
        
        this.quests.set(fullQuest.id, fullQuest);
        return fullQuest;
    }
    
    assignQuest(entityId: string, questId: string): boolean {
        const quest = this.quests.get(questId);
        if (!quest) return false;
        
        // Check prerequisites
        if (!this.checkPrerequisites(entityId, quest.prerequisites)) {
            return false;
        }
        
        // Initialize entity quest tracking
        if (!this.entityQuests.has(entityId)) {
            this.entityQuests.set(entityId, new Set());
        }
        
        this.entityQuests.get(entityId)!.add(questId);
        
        // Activate quest
        quest.isActive = true;
        quest.startTime = Date.now();
        
        // Reset objectives
        for (const objective of quest.objectives) {
            objective.current = 0;
            objective.completed = false;
        }
        
        return true;
    }
    
    completeQuest(entityId: string, questId: string): boolean {
        const quest = this.quests.get(questId);
        if (!quest || !quest.isActive) return false;
        
        // Check if all objectives are completed
        const allCompleted = quest.objectives.every(obj => obj.completed);
        if (!allCompleted) return false;
        
        quest.isCompleted = true;
        quest.isActive = false;
        
        // Grant rewards
        this.grantRewards(entityId, quest.rewards);
        
        return true;
    }
    
    failQuest(entityId: string, questId: string): void {
        const quest = this.quests.get(questId);
        if (!quest) return;
        
        quest.isActive = false;
        quest.isCompleted = false;
        
        // Remove from entity's active quests
        const entityQuests = this.entityQuests.get(entityId);
        if (entityQuests) {
            entityQuests.delete(questId);
        }
    }
    
    // Objective tracking
    updateObjective(entityId: string, questId: string, objectiveId: string, progress: number): void {
        const quest = this.quests.get(questId);
        if (!quest || !quest.isActive) return;
        
        const objective = quest.objectives.find(obj => obj.id === objectiveId);
        if (!objective || objective.completed) return;
        
        objective.current = (objective.current || 0) + progress;
        
        // Check if objective is completed
        if (objective.amount && objective.current >= objective.amount) {
            objective.completed = true;
        }
        
        // Check if quest is completed
        if (quest.objectives.every(obj => obj.completed)) {
            this.completeQuest(entityId, questId);
        }
    }
    
    // Quest queries
    getEntityQuests(entityId: string): Quest[] {
        const questIds = this.entityQuests.get(entityId);
        if (!questIds) return [];
        
        return Array.from(questIds)
            .map(id => this.quests.get(id))
            .filter(quest => quest !== undefined) as Quest[];
    }
    
    getActiveQuests(entityId: string): Quest[] {
        return this.getEntityQuests(entityId).filter(quest => quest.isActive);
    }
    
    getCompletedQuests(entityId: string): Quest[] {
        return this.getEntityQuests(entityId).filter(quest => quest.isCompleted);
    }
    
    getAvailableQuests(entityId: string): Quest[] {
        return Array.from(this.quests.values())
            .filter(quest => !quest.isActive && !quest.isCompleted)
            .filter(quest => this.checkPrerequisites(entityId, quest.prerequisites));
    }
    
    // Helper methods
    private checkPrerequisites(entityId: string, prerequisites: string[]): boolean {
        const completedQuests = this.getCompletedQuests(entityId);
        const completedIds = new Set(completedQuests.map(q => q.id));
        
        return prerequisites.every(prereq => completedIds.has(prereq));
    }
    
    private checkQuestObjectives(entityId: string, quest: Quest, scene: Scene): void {
        for (const objective of quest.objectives) {
            if (objective.completed) continue;
            
            if (objective.checkCompletion) {
                const isCompleted = objective.checkCompletion(entityId, scene, { quest, objective });
                if (isCompleted) {
                    objective.completed = true;
                }
            }
        }
        
        // Check if quest is completed
        if (quest.objectives.every(obj => obj.completed)) {
            this.completeQuest(entityId, quest.id);
        }
    }
    
    private grantRewards(entityId: string, rewards: QuestReward[]): void {
        // This would typically integrate with other systems
        // For now, just log the rewards
        console.log(`Granting rewards to entity ${entityId}:`, rewards);
        
        // Example: Grant resources through economy system
        const economySystem = this.getEconomySystem();
        if (economySystem) {
            for (const reward of rewards) {
                if (reward.type === 'resource' && reward.amount) {
                    economySystem.addResource(entityId, reward.id, reward.amount);
                }
            }
        }
    }
    
    private getEconomySystem(): any {
        // This would typically be accessed via service locator
        return null;
    }
}