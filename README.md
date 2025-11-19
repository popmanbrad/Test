# Game Engine Core

A modular 2D game engine built with vanilla JavaScript and HTML5 Canvas, featuring Entity-Component-System (ECS) architecture, deterministic game loop, and extensible systems.

## Features

### Core Engine
- **Deterministic Game Loop**: Fixed timestep with accumulator for consistent physics
- **60 FPS Target**: Optimized rendering with delta-time handling
- **Pause/Speed Control**: Time scaling and pause functionality
- **Event Bus**: Decoupled communication between systems
- **Service Locator**: Easy access to engine services and systems

### Entity-Component-System (ECS)
- **Flexible Architecture**: Component-based entity design
- **Spatial Indexing**: Efficient spatial queries for performance
- **Query System**: Easy entity filtering by components
- **Serialization**: Save/load game state support

### Rendering
- **Canvas Renderer**: Hardware-accelerated 2D rendering
- **Responsive Design**: Automatic canvas resizing
- **Camera System**: Pan, zoom, and camera effects
- **Sprite Support**: Efficient sprite rendering with placeholders

### Input Management
- **Keyboard Input**: Full keyboard support with event handling
- **Mouse Input**: Mouse position, buttons, and wheel support
- **Touch Support**: Mobile-friendly touch controls
- **Action Mapping**: Convenient input abstraction

### Game Systems
- **Movement System**: Entity movement with boundary checking
- **Render System**: Sprite and placeholder rendering
- **Particle System**: Particle effects with emitters
- **Animation System**: Sprite animation support
- **Economy System**: Resource management and transactions
- **AI System**: Behavior trees and AI states
- **Quest System**: Quest management and tracking

### Developer Tools
- **Debug Overlay**: Real-time performance monitoring
- **Camera Controls**: WASD/Arrow keys for panning, Q/E for zoom
- **Time Controls**: Space to pause, 1/2 for time scaling
- **Toggle Debug**: D key to toggle debug overlay

## Quick Start

1. **Start the development server**:
   ```bash
   npm start
   ```

2. **Open your browser**:
   Navigate to `http://localhost:8080`

3. **Controls**:
   - **SPACE**: Pause/Resume game
   - **D**: Toggle debug overlay
   - **WASD/Arrow Keys**: Pan camera
   - **Q/E**: Zoom in/out
   - **1/2**: Decrease/Increase time scale

## Architecture

### Engine Core
```
GameEngine
├── Game Loop (fixed timestep)
├── System Management
├── Event Bus
└── Service Locator
```

### Entity-Component-System
```
Scene
├── Entities (ID-based)
├── Components (data)
└── Systems (logic)
```

### Available Systems
- **MovementSystem**: Handles entity movement
- **RenderSystem**: Renders sprites and placeholders
- **ParticleSystem**: Manages particle effects
- **AnimationSystem**: Handles sprite animations
- **EconomySystem**: Resource management
- **AISystem**: AI behaviors and decision making
- **QuestSystem**: Quest tracking and completion

## Creating Entities

```javascript
// Create a simple entity
const entity = scene.createEntity({
    x: 100,
    y: 100,
    width: 64,
    height: 32,
    sprite: 'fish',
    velocity: {
        x: 50,
        y: 25
    }
});

// Add components manually
scene.addComponent(entity.id, 'health', { current: 100, max: 100 });
scene.addComponent(entity.id, 'ai', aiSystem.createWanderAI());
```

## Creating Systems

```javascript
export class CustomSystem {
    init(scene) {
        this.scene = scene;
    }
    
    update(deltaTime, scene) {
        const entities = scene.queryComponents(['position', 'velocity']);
        // Update logic here
    }
    
    render(ctx, assetLoader, scene, alpha) {
        // Rendering logic here
    }
}

// Add to scene
scene.addSystem(new CustomSystem());
```

## Asset Management

```javascript
// Load images
await assetLoader.loadImage('player', 'assets/player.png');

// Load JSON data
const levelData = await assetLoader.loadJSON('level1', 'levels/level1.json');

// Get loaded assets
const image = assetLoader.getImage('player');
const data = assetLoader.getJSON('level1');
```

## Performance Features

- **Spatial Indexing**: Efficient spatial queries
- **Object Pooling**: Reuse objects to reduce garbage collection
- **Fixed Timestep**: Deterministic updates regardless of frame rate
- **Component Queries**: Efficient entity filtering
- **Batch Rendering**: Optimized draw calls

## Extending the Engine

The engine is designed to be modular and extensible:

1. **Add new components** to store data
2. **Create new systems** for game logic
3. **Register services** with the ServiceLocator
4. **Listen to events** via the EventBus
5. **Extend existing systems** with new functionality

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## License

MIT License - feel free to use this engine in your projects!