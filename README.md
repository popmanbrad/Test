# Game Engine - Modern TypeScript Monorepo

A modern TypeScript game engine built with Entity-Component-System (ECS) architecture, featuring Vite for fast development, comprehensive testing, and a scalable monorepo structure.

## 🚀 Features

### Core Engine
- **TypeScript**: Full type safety and modern JavaScript features
- **ECS Architecture**: Flexible Entity-Component-System design
- **Deterministic Game Loop**: Fixed timestep with accumulator for consistent physics
- **60 FPS Target**: Optimized rendering with delta-time handling
- **Event Bus**: Decoupled communication between systems
- **Service Locator**: Easy access to engine services and systems

### Rendering & Input
- **Canvas Renderer**: Hardware-accelerated 2D rendering
- **Camera System**: Pan, zoom, and camera effects with smooth following
- **Input Management**: Unified keyboard, mouse, and touch support
- **Action Mapping**: Convenient input abstraction

### Game Systems
- **Movement System**: Entity movement with boundary checking
- **Render System**: Sprite and placeholder rendering
- **Particle System**: Particle effects with emitters
- **Animation System**: Sprite animation support
- **Economy System**: Resource management and transactions
- **AI System**: Behavior trees and AI states
- **Quest System**: Quest management and tracking

### Developer Experience
- **Vite**: Lightning-fast development server and builds
- **Hot Reload**: Instant development feedback
- **ESLint**: Code linting and consistency
- **Prettier**: Automatic code formatting
- **Vitest**: Fast unit testing
- **Playwright**: End-to-end testing
- **TypeScript**: Full type checking and IntelliSense

### Monorepo Structure
- **Client**: Frontend game engine and UI
- **Server**: Mock multiplayer services and API
- **Shared**: Common types, constants, and utilities

## 🏗️ Project Structure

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

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd game-engine-monorepo
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

### Development

1. **Start development servers** (both client and server):
   ```bash
   npm run dev
   ```

2. **Start client only**:
   ```bash
   npm run dev:client
   ```
   Open http://localhost:5173

3. **Start server only**:
   ```bash
   npm run dev:server
   ```
   Server runs on http://localhost:3001

### Building

1. **Build all workspaces**:
   ```bash
   npm run build
   ```

2. **Build client only**:
   ```bash
   npm run build:client
   ```

3. **Build server only**:
   ```bash
   npm run build:server
   ```

### Testing

1. **Run all tests**:
   ```bash
   npm run test
   ```

2. **Run unit tests**:
   ```bash
   npm run test:unit
   ```

3. **Run e2e tests**:
   ```bash
   npm run test:e2e
   ```

4. **Watch mode for unit tests**:
   ```bash
   npm run test:watch
   ```

### Code Quality

1. **Lint code**:
   ```bash
   npm run lint
   ```

2. **Fix linting issues**:
   ```bash
   npm run lint:fix
   ```

3. **Format code**:
   ```bash
   npm run format
   ```

4. **Type checking**:
   ```bash
   npm run typecheck
   ```

## 🎮 Game Controls

### Keyboard
- **SPACE**: Pause/Resume game
- **D**: Toggle debug overlay
- **WASD/Arrow Keys**: Pan camera
- **Q/E**: Zoom in/out
- **1/2**: Decrease/Increase time scale

### Mouse
- **Left Click**: Primary action
- **Mouse Wheel**: Zoom camera
- **Mouse Movement**: Look around

### Touch (Mobile)
- **Touch**: Primary action
- **Drag**: Pan camera
- **Pinch**: Zoom

## 🏛️ Architecture

The engine follows a modular, component-based architecture:

### Entity-Component-System (ECS)

```typescript
// Create an entity
const entity = scene.createEntity({
  x: 100,
  y: 100,
  width: 64,
  height: 32,
  sprite: 'fish',
  velocity: { x: 50, y: 25 }
});

// Add components manually
scene.addComponent(entity.id, {
  type: 'health',
  data: { current: 100, max: 100 }
});
```

### System Implementation

```typescript
export class CustomSystem implements System {
  name = 'customSystem';
  
  init(scene: Scene): void {
    // Initialize system
  }
  
  update(deltaTime: number, scene: Scene): void {
    const entities = scene.queryComponents(['position', 'velocity']);
    // Update logic here
  }
  
  render(ctx: CanvasRenderingContext2D, scene: Scene, alpha: number): void {
    // Rendering logic here
  }
}

// Add to scene
scene.addSystem(new CustomSystem());
```

### Service Locator

```typescript
// Access engine services
const engine = serviceLocator.get('engine');
const scene = serviceLocator.get('scene');
const camera = serviceLocator.get('camera');
const input = serviceLocator.get('inputManager');
```

## 📦 Dependencies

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
- **Concurrently**: Run multiple scripts

### Production Dependencies
- **Express**: Server framework
- **Socket.IO**: Real-time communication
- **Canvas API**: 2D rendering

## 🧪 Testing

### Unit Tests
Unit tests are written with Vitest and focus on individual components and systems:

```bash
# Run unit tests
npm run test:unit

# Watch mode
npm run test:watch
```

### End-to-End Tests
E2E tests use Playwright to test the complete game flow:

```bash
# Run E2E tests
npm run test:e2e

# Run with UI
npx playwright test --ui
```

### Test Coverage
- Engine core systems
- Component management
- System interactions
- Input handling
- Rendering pipeline
- Network communication

## 🎨 Asset Pipeline

### Supported Formats
- **Images**: PNG, JPEG, SVG, WebP
- **Audio**: MP3, OGG, WAV
- **Data**: JSON, custom binary formats

### Asset Loading
```typescript
// Load assets
await assetLoader.loadImage('player', '/assets/player.png');
await assetLoader.loadAudio('music', '/assets/background.mp3');
await assetLoader.loadJSON('level', '/assets/level1.json');

// Use assets
const image = assetLoader.getImage('player');
const audio = assetLoader.getAudio('music');
const data = assetLoader.getJSON('level');
```

## 🌐 Multiplayer

The engine includes a mock multiplayer server for testing:

### Server Features
- Real-time synchronization
- Player session management
- Game state broadcasting
- REST API for state queries

### Client Integration
- Automatic reconnection
- Input prediction
- State reconciliation
- Lag compensation

## 🔧 Configuration

### Environment Variables
- `PORT`: Server port (default: 3001)
- `NODE_ENV`: Environment mode

### Game Configuration
Game settings are managed through shared constants:

```typescript
// From shared/index.ts
export const GAME_CONSTANTS = {
  CANVAS_WIDTH: 1920,
  CANVAS_HEIGHT: 1080,
  TARGET_FPS: 60,
  FIXED_TIMESTEP: 1 / 60,
  MAX_ACCUMULATOR: 0.25,
} as const;
```

## 📚 Documentation

- **[Architecture Guide](./ARCHITECTURE.md)**: Detailed architecture documentation
- **[API Reference](./docs/api/)**: Complete API documentation
- **[Examples](./examples/)**: Code examples and tutorials
- **[Contributing Guide](./CONTRIBUTING.md)**: How to contribute to the project

## 🚀 Performance

### Optimization Features
- **Spatial Indexing**: Efficient spatial queries
- **Object Pooling**: Reduced garbage collection
- **Viewport Culling**: Only render visible entities
- **Sprite Batching**: Optimized draw calls
- **Fixed Timestep**: Deterministic updates

### Performance Monitoring
- FPS counter
- Entity count tracking
- Memory usage monitoring
- Debug overlay with performance metrics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run the test suite
6. Submit a pull request

## 📄 License

MIT License - feel free to use this engine in your projects!

## 🙏 Acknowledgments

- Built with modern web technologies
- Inspired by industry best practices
- Community-driven development
- Open source contribution

---

## 🎯 Quick Start Checklist

- [ ] Install dependencies: `npm install`
- [ ] Start development: `npm run dev`
- [ ] Open browser: http://localhost:5173
- [ ] Try the controls (WASD, Space, D, Q/E)
- [ ] Run tests: `npm run test`
- [ ] Check architecture: [ARCHITECTURE.md](./ARCHITECTURE.md)

Welcome to the modern game engine development experience! 🎮