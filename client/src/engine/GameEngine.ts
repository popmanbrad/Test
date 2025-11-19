import type { System } from '@shared';
import { EventBus } from './EventBus';
import { AssetLoader } from './AssetLoader';
import { InputManager } from './InputManager';
import { Camera } from './Camera';
import { Scene } from './Scene';
import { DebugOverlay } from './DebugOverlay';

export interface GameEngineConfig {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    eventBus: EventBus;
    assetLoader: AssetLoader;
    inputManager: InputManager;
    camera: Camera;
    debugOverlay: DebugOverlay;
    scene: Scene;
    targetFPS?: number;
}

export class GameEngine {
    public canvas: HTMLCanvasElement;
    public ctx: CanvasRenderingContext2D;
    public eventBus: EventBus;
    public assetLoader: AssetLoader;
    public inputManager: InputManager;
    public camera: Camera;
    public debugOverlay: DebugOverlay;
    public scene: Scene;
    
    // Engine state
    private isRunning = false;
    private isPaused = false;
    private timeScale = 1.0;
    private targetFPS: number;
    private frameTime: number;
    
    // Timing
    private lastTime = 0;
    private accumulator = 0;
    private currentTime = 0;
    private deltaTime = 0;
    
    // Performance tracking
    private frameCount = 0;
    private fps = 0;
    private fpsUpdateTime = 0;
    
    // Systems
    private systems: System[] = [];

    constructor(config: GameEngineConfig) {
        this.canvas = config.canvas;
        this.ctx = config.ctx;
        this.eventBus = config.eventBus;
        this.assetLoader = config.assetLoader;
        this.inputManager = config.inputManager;
        this.camera = config.camera;
        this.debugOverlay = config.debugOverlay;
        this.scene = config.scene;
        
        this.targetFPS = config.targetFPS || 60;
        this.frameTime = 1000 / this.targetFPS;
        
        // Setup input handlers
        this.setupInputHandlers();
    }
    
    private setupInputHandlers(): void {
        this.inputManager.on('keydown', (event: any) => {
            switch(event.key) {
                case ' ':
                    this.togglePause();
                    break;
                case 'd':
                case 'D':
                    this.debugOverlay.toggle();
                    break;
                case '1':
                    this.setTimeScale(Math.max(0.1, this.timeScale - 0.1));
                    break;
                case '2':
                    this.setTimeScale(Math.min(3.0, this.timeScale + 0.1));
                    break;
            }
        });
        
        // Camera controls
        this.inputManager.on('keydown', (event: any) => {
            const panSpeed = 10;
            const zoomSpeed = 0.1;
            
            switch(event.key) {
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    this.camera.pan(-panSpeed, 0);
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    if (event.key.toLowerCase() !== 'd') { // Don't conflict with debug toggle
                        this.camera.pan(panSpeed, 0);
                    }
                    break;
                case 'ArrowUp':
                case 'w':
                case 'W':
                    this.camera.pan(0, -panSpeed);
                    break;
                case 'ArrowDown':
                case 's':
                case 'S':
                    this.camera.pan(0, panSpeed);
                    break;
                case 'q':
                case 'Q':
                    this.camera.zoom(zoomSpeed);
                    break;
                case 'e':
                case 'E':
                    this.camera.zoom(-zoomSpeed);
                    break;
            }
        });
    }
    
    start(): void {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.lastTime = performance.now();
        this.gameLoop(this.lastTime);
        
        this.eventBus.emit('engine:started');
    }
    
    stop(): void {
        this.isRunning = false;
        this.eventBus.emit('engine:stopped');
    }
    
    togglePause(): void {
        this.isPaused = !this.isPaused;
        this.eventBus.emit('engine:pause', { paused: this.isPaused });
    }
    
    setTimeScale(scale: number): void {
        this.timeScale = Math.max(0.1, Math.min(3.0, scale));
        this.eventBus.emit('engine:timeScale', { scale: this.timeScale });
    }
    
    addSystem(system: System): void {
        this.systems.push(system);
        system.init(this.scene);
    }
    
    removeSystem(system: System): void {
        const index = this.systems.indexOf(system);
        if (index > -1) {
            this.systems.splice(index, 1);
        }
    }
    
    private gameLoop(timestamp: number): void {
        if (!this.isRunning) return;
        
        // Calculate delta time
        this.currentTime = timestamp;
        this.deltaTime = this.currentTime - this.lastTime;
        this.lastTime = this.currentTime;
        
        // Update FPS counter
        this.updateFPS(timestamp);
        
        // Fixed timestep with accumulator for deterministic updates
        this.accumulator += this.deltaTime;
        const fixedDeltaTime = this.frameTime * this.timeScale;
        
        while (this.accumulator >= fixedDeltaTime) {
            if (!this.isPaused) {
                this.update(fixedDeltaTime);
            }
            this.accumulator -= fixedDeltaTime;
        }
        
        // Render with interpolation
        const alpha = this.accumulator / fixedDeltaTime;
        this.render(alpha);
        
        // Continue loop
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    private update(deltaTime: number): void {
        // Update input manager
        this.inputManager.update();
        
        // Update all systems
        for (const system of this.systems) {
            system.update(deltaTime, this.scene);
        }
        
        // Update scene (entity updates)
        this.scene.update(deltaTime);
        
        // Update camera
        this.camera.update(deltaTime);
        
        // Emit update event
        this.eventBus.emit('engine:update', { deltaTime });
    }
    
    private render(alpha: number): void {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Save context state
        this.ctx.save();
        
        // Apply camera transform
        this.camera.applyTransform(this.ctx);
        
        // Render scene
        this.scene.render(this.ctx, this.assetLoader, alpha);
        
        // Restore context state
        this.ctx.restore();
        
        // Render UI elements (not affected by camera)
        this.renderUI();
        
        // Update debug overlay
        this.debugOverlay.update({
            fps: this.fps,
            entityCount: this.scene.getEntityCount(),
            cameraX: Math.round(this.camera.x),
            cameraY: Math.round(this.camera.y),
            zoom: this.camera.zoom,
            timeScale: this.timeScale
        });
        
        // Emit render event
        this.eventBus.emit('engine:render', { alpha });
    }
    
    private renderUI(): void {
        // UI rendering can be added here
        // This layer is not affected by camera transforms
    }
    
    private updateFPS(timestamp: number): void {
        this.frameCount++;
        
        if (timestamp - this.fpsUpdateTime >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.fpsUpdateTime = timestamp;
        }
    }
}