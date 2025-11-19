# Game Engine Architecture

## Overview

This is a modern TypeScript game engine built with Entity-Component-System (ECS) architecture, designed for 2D games with Canvas rendering. The engine uses a monorepo structure with separate workspaces for client, server, and shared code.

## Monorepo Structure

```
game-engine-monorepo/
├── client/                 # Frontend game client
│   ├── src/
│   │   ├── engine/        # Core engine systems
│   │   ├── systems/       # Game logic systems
│   │   ├── assets/        # Game assets
│   │   └── main.ts        # Entry point
│   ├── index.html         # Main HTML file
│   └── vite.config.ts     # Vite configuration
├── server/                # Backend server for multiplayer
│   ├── src/
│   │   └── index.ts       # Server entry point
│   └── tsconfig.json      # TypeScript configuration
├── shared/                # Shared types and utilities
│   └── src/
│       └── index.ts       # Shared type definitions
├── test/                  # Test files
│   ├── e2e/              # Playwright e2e tests
│   └── setup.ts          # Test setup
├── package.json           # Root package configuration
├── tsconfig.json          # TypeScript configuration
├── vite.config.ts         # Vitest configuration
└── playwright.config.ts   # Playwright configuration
```

## Core Architecture

### 1. Entity-Component-System (ECS)

The engine follows a pure ECS architecture:

- **Entities**: Unique identifiers with no inherent behavior
- **Components**: Data containers that describe entity properties
- **Systems**: Logic processors that operate on entities with specific components

#### Component Types

```typescript
// Core components
- PositionComponent: x, y coordinates
- VelocityComponent: movement vectors
- RenderComponent: visual properties (sprite, color, size)
- HealthComponent: health points
- AnimationComponent: animation state
- ColliderComponent: collision boundaries
- ParticleComponent: particle effect properties
```

#### System Architecture

```typescript
interface System {
  name: string;
  init(scene: Scene): void;
  update(deltaTime: number, scene: Scene): void;
  render?(ctx: CanvasRenderingContext2D, scene: Scene, alpha: number): void;
}
```

### 2. Engine Core

#### Game Loop
- Fixed timestep with accumulator for deterministic physics
- Target 60 FPS with configurable time scaling
- Pause/resume functionality
- Smooth frame interpolation

#### Service Locator Pattern
Centralized service registry for dependency injection:
```typescript
serviceLocator.get('engine')     // Game engine instance
serviceLocator.get('scene')      // Current scene
serviceLocator.get('camera')     // Camera system
serviceLocator.get('input')      // Input manager
// ... etc
```

#### Event System
Decoupled communication using EventBus:
```typescript
eventBus.emit('player:died', { playerId: '123' });
eventBus.on('player:died', (data) => handlePlayerDeath(data));
```

### 3. Rendering Pipeline

#### Canvas Renderer
- Hardware-accelerated 2D rendering
- Sprite batching for performance
- Camera transformations
- Layer-based rendering system

#### Camera System
- Pan, zoom, and rotation
- Smooth following behaviors
- Screen/world coordinate conversion
- Viewport culling

### 4. Input Management

#### Input Manager
- Unified input handling for keyboard, mouse, and touch
- Action mapping system
- Input state queries
- Event-driven input handling

#### Input Actions
```typescript
// Predefined actions
'jump': [' ', 'w', 'W', 'ArrowUp']
'moveLeft': ['a', 'A', 'ArrowLeft']
'moveRight': ['d', 'D', 'ArrowRight']
'fire': ['Mouse0']
```

### 5. Asset Pipeline

#### Asset Loader
- Async asset loading with progress tracking
- Image, audio, and JSON data support
- Caching and dependency management
- Error handling and fallbacks

#### Asset Organization
```
assets/
├── images/
│   ├── sprites/
│   ├── backgrounds/
│   └── ui/
├── audio/
│   ├── sfx/
│   └── music/
└── data/
    ├── levels/
    ├── configs/
    └── animations/
```

## Game Systems

### 1. Core Systems

#### Movement System
- Position and velocity integration
- Boundary checking
- Collision detection integration
- Physics simulation

#### Render System
- Sprite rendering
- Placeholder rendering
- Sorting and layering
- Visibility culling

#### Animation System
- Sprite sheet animation
- State machine support
- Frame interpolation
- Animation blending

### 2. Advanced Systems

#### Particle System
- Particle emitters
- Physics simulation
- Lifetime management
- Performance optimization

#### Economy System
- Resource management
- Transaction processing
- Inventory management
- Trading mechanics

#### AI System
- Behavior trees
- State machines
- Pathfinding integration
- Decision making

#### Quest System
- Quest tracking
- Objective management
- Progress tracking
- Reward distribution

## State Management

### Client State
- **Zustand** for reactive state management
- Component-level state for UI
- Game state in Scene/ECS
- Network state synchronization

### Server State
- Authoritative game state
- Client session management
- Real-time synchronization
- Conflict resolution

## Networking

### Architecture
- **Socket.IO** for real-time communication
- REST API for game state queries
- Event-driven message passing
- Client prediction and server reconciliation

### Message Types
```typescript
interface NetworkMessage {
  type: string;
  data: unknown;
  timestamp: number;
}
```

## Performance Optimizations

### 1. Spatial Indexing
- Grid-based spatial partitioning
- Efficient collision detection
- Viewport culling
- Query optimization

### 2. Object Pooling
- Memory allocation optimization
- Reduced garbage collection
- Reusable object patterns
- Automatic pool management

### 3. Rendering Optimizations
- Sprite batching
- Dirty rectangle rendering
- Level-of-detail systems
- Frame rate limiting

## Testing Strategy

### 1. Unit Testing
- **Vitest** for fast unit tests
- Component testing
- System integration tests
- Mock implementations

### 2. End-to-End Testing
- **Playwright** for browser automation
- Game flow testing
- Performance testing
- Cross-browser compatibility

### 3. Test Organization
```
test/
├── unit/              # Unit tests
├── integration/       # Integration tests
├── e2e/              # End-to-end tests
└── fixtures/         # Test data
```

## Development Workflow

### 1. Development Server
```bash
npm run dev          # Start both client and server
npm run dev:client   # Client only
npm run dev:server   # Server only
```

### 2. Build Process
```bash
npm run build        # Build all workspaces
npm run build:client # Client build
npm run build:server # Server build
```

### 3. Testing
```bash
npm run test         # Run all tests
npm run test:unit    # Unit tests only
npm run test:e2e     # E2E tests only
```

### 4. Code Quality
```bash
npm run lint         # ESLint checking
npm run format       # Prettier formatting
npm run typecheck    # TypeScript checking
```

## Coding Conventions

### 1. TypeScript
- Strict mode enabled
- Type annotations for all public APIs
- Interface-first design
- Generic types for reusability

### 2. Naming Conventions
- **PascalCase** for classes and interfaces
- **camelCase** for methods and variables
- **UPPER_CASE** for constants
- **kebab-case** for file names

### 3. File Organization
- One class per file
- Barrel exports for modules
- Clear separation of concerns
- Consistent import ordering

### 4. Code Style
- 2-space indentation
- 100-character line limit
- Trailing commas
- No semicolons (optional)

## Dependencies

### Core Dependencies
- **TypeScript**: Type safety and modern JavaScript features
- **Vite**: Fast development server and build tool
- **Zustand**: Lightweight state management
- **Howler.js**: Audio management

### Development Dependencies
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Vitest**: Unit testing
- **Playwright**: E2E testing

### Production Dependencies
- **Express**: Server framework
- **Socket.IO**: Real-time communication
- **Canvas API**: 2D rendering

## Asset Pipeline

### 1. Image Assets
- PNG for sprites with transparency
- JPEG for backgrounds
- SVG for UI elements
- WebP for optimized delivery

### 2. Audio Assets
- MP3 for music
- OGG for sound effects
- Web Audio API integration
- Audio streaming support

### 3. Data Assets
- JSON for configuration
- Custom binary formats for large datasets
- Compression for network transfer
- Versioning and caching

## Future Extensions

### 1. Graphics
- WebGL renderer for 3D support
- Shader system
- Post-processing effects
- Particle system enhancements

### 2. Physics
- Integrated physics engine
- Collision response
- Joint constraints
- Soft body physics

### 3. Multiplayer
- Dedicated server support
- Matchmaking system
- Anti-cheat measures
- Network optimization

### 4. Tools
- Visual editor
- Asset pipeline tools
- Debugging utilities
- Performance profiling

## Conclusion

This architecture provides a solid foundation for building 2D games with modern web technologies. The ECS architecture ensures flexibility and performance, while the monorepo structure enables scalable development. The comprehensive testing strategy and development workflow ensure code quality and maintainability.