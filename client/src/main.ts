import { GameEngine } from './engine/GameEngine';
import { AssetLoader } from './engine/AssetLoader';
import { InputManager } from './engine/InputManager';
import { EventBus } from './engine/EventBus';
import { DebugOverlay } from './engine/DebugOverlay';
import { Camera } from './engine/Camera';
import { Scene } from './engine/Scene';
import { ServiceLocator, serviceLocator } from './engine/ServiceLocator';
import { MovementSystem } from '../systems/MovementSystem';
import { RenderSystem } from '../systems/RenderSystem';
import { ParticleSystem } from '../systems/ParticleSystem';
import { AnimationSystem } from '../systems/AnimationSystem';
import { EconomySystem } from '../systems/EconomySystem';
import { AISystem } from '../systems/AISystem';
import { QuestSystem } from '../systems/QuestSystem';
import { fishSpriteData } from './assets/fish-sprite';
import type { System } from '@shared';

// Initialize the game engine
const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

// Setup responsive canvas
function resizeCanvas(): void {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Initialize core systems
const eventBus = new EventBus();
const assetLoader = new AssetLoader(eventBus);
const inputManager = new InputManager(canvas);
const camera = new Camera(canvas.width, canvas.height);
const debugOverlay = new DebugOverlay();
const scene = new Scene();

// Create game engine
const engine = new GameEngine({
    canvas,
    ctx,
    eventBus,
    assetLoader,
    inputManager,
    camera,
    debugOverlay,
    scene,
    targetFPS: 60
});

// Register services with service locator
serviceLocator.register('engine', engine);
serviceLocator.register('scene', scene);
serviceLocator.register('eventBus', eventBus);
serviceLocator.register('assetLoader', assetLoader);
serviceLocator.register('inputManager', inputManager);
serviceLocator.register('camera', camera);
serviceLocator.register('debugOverlay', debugOverlay);

// Load assets and start the game
async function init(): Promise<void> {
    try {
        // Create fish sprite from data URL
        const fishImage = new Image();
        fishImage.src = fishSpriteData;
        await new Promise<void>((resolve, reject) => {
            fishImage.onload = () => resolve();
            fishImage.onerror = reject;
        });
        
        // Load the fish sprite into asset loader
        assetLoader.images.set('fish', fishImage);
        
        // Create systems
        const movementSystem = new MovementSystem();
        const renderSystem = new RenderSystem();
        const particleSystem = new ParticleSystem();
        const animationSystem = new AnimationSystem();
        const economySystem = new EconomySystem();
        const aiSystem = new AISystem();
        const questSystem = new QuestSystem();

        // Add systems to scene
        scene.addSystem(movementSystem);
        scene.addSystem(renderSystem);
        scene.addSystem(particleSystem);
        scene.addSystem(animationSystem);
        scene.addSystem(economySystem);
        scene.addSystem(aiSystem);
        scene.addSystem(questSystem);

        // Register systems with service locator
        serviceLocator.register('economySystem', economySystem);
        serviceLocator.register('aiSystem', aiSystem);
        serviceLocator.register('questSystem', questSystem);
        serviceLocator.register('movementSystem', movementSystem);
        serviceLocator.register('renderSystem', renderSystem);
        serviceLocator.register('particleSystem', particleSystem);
        serviceLocator.register('animationSystem', animationSystem);
        
        // Set world bounds for movement system
        movementSystem.setWorldBounds(-500, -500, 1500, 1500);
        
        // Create sample entities with fish sprites
        for (let i = 0; i < 10; i++) {
            const entity = scene.createEntity({
                x: Math.random() * 800,
                y: Math.random() * 600,
                width: 64,
                height: 32,
                sprite: 'fish',
                velocity: {
                    x: (Math.random() - 0.5) * 100,
                    y: (Math.random() - 0.5) * 100
                }
            });
        }
        
        // Add a particle emitter for testing
        const emitter = {
            update: function(dt: number, particleSystem: ParticleSystem): void {
                // Emit bubbles occasionally
                if (Math.random() < 0.02) {
                    particleSystem.emit({
                        x: Math.random() * 800,
                        y: 600,
                        vx: (Math.random() - 0.5) * 20,
                        vy: -50 - Math.random() * 50,
                        size: 2 + Math.random() * 4,
                        color: 'rgba(100, 200, 255, 0.6)',
                        life: 2,
                        decay: 0.5,
                        friction: 0.98,
                        sizeDecay: 0.1
                    });
                }
            }
        };
        particleSystem.addEmitter(emitter);
        
        // Start the engine
        engine.start();
        
    } catch (error) {
        console.error('Failed to initialize game:', error);
    }
}

init();