// Game Engine Shared Types and Constants

// Core game constants
export const GAME_CONSTANTS = {
  CANVAS_WIDTH: 1920,
  CANVAS_HEIGHT: 1080,
  TARGET_FPS: 60,
  FIXED_TIMESTEP: 1 / 60,
  MAX_ACCUMULATOR: 0.25,
} as const;

// Entity-Component-System types
export interface Entity {
  id: string;
  components: Map<string, Component>;
}

export interface Component {
  type: string;
  data: Record<string, unknown>;
}

// Core component types
export interface PositionComponent extends Component {
  type: 'position';
  data: {
    x: number;
    y: number;
  };
}

export interface VelocityComponent extends Component {
  type: 'velocity';
  data: {
    x: number;
    y: number;
  };
}

export interface RenderComponent extends Component {
  type: 'render';
  data: {
    width: number;
    height: number;
    sprite?: string;
    color?: string;
  };
}

export interface HealthComponent extends Component {
  type: 'health';
  data: {
    current: number;
    max: number;
  };
}

// System interface
export interface System {
  readonly name: string;
  init(scene: Scene): void;
  update(deltaTime: number, scene: Scene): void;
  render?(ctx: CanvasRenderingContext2D, scene: Scene, alpha: number): void;
}

// Scene interface
export interface Scene {
  entities: Map<string, Entity>;
  systems: System[];
  createEntity(components?: Component[]): Entity;
  addComponent(entityId: string, component: Component): void;
  removeComponent(entityId: string, componentType: string): void;
  getComponent<T extends Component>(entityId: string, componentType: string): T | undefined;
  queryComponents(componentTypes: string[]): Entity[];
  addSystem(system: System): void;
  removeSystem(systemName: string): void;
}

// Event system
export interface EventBus {
  on(event: string, callback: (data?: unknown) => void): void;
  off(event: string, callback: (data?: unknown) => void): void;
  emit(event: string, data?: unknown): void;
}

// Asset types
export interface Asset {
  id: string;
  type: 'image' | 'audio' | 'json';
  url: string;
  data?: unknown;
}

export interface AssetLoader {
  loadImage(id: string, url: string): Promise<HTMLImageElement>;
  loadAudio(id: string, url: string): Promise<HTMLAudioElement>;
  loadJSON(id: string, url: string): Promise<unknown>;
  getImage(id: string): HTMLImageElement | undefined;
  getAudio(id: string): HTMLAudioElement | undefined;
  getJSON(id: string): unknown;
}

// Input types
export interface InputState {
  keyboard: Map<string, boolean>;
  mouse: {
    x: number;
    y: number;
    buttons: Map<number, boolean>;
  };
  touch: Map<number, { x: number; y: number }>;
}

export interface InputManager {
  isKeyPressed(key: string): boolean;
  isMouseButtonPressed(button: number): boolean;
  getMousePosition(): { x: number; y: number };
  getTouchPosition(touchId: number): { x: number; y: number } | undefined;
}

// Camera types
export interface Camera {
  x: number;
  y: number;
  zoom: number;
  width: number;
  height: number;
  worldToScreen(worldX: number, worldY: number): { x: number; y: number };
  screenToWorld(screenX: number, screenY: number): { x: number; y: number };
  pan(x: number, y: number): void;
  setZoom(zoom: number): void;
}

// Particle system types
export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface ParticleEmitter {
  x: number;
  y: number;
  rate: number;
  lifetime: number;
  particleTemplate: Partial<Particle>;
  emit(count?: number): Particle[];
  update(deltaTime: number): Particle[];
}

// Animation types
export interface Animation {
  name: string;
  frames: number[];
  frameDuration: number;
  loop: boolean;
}

export interface AnimationComponent extends Component {
  type: 'animation';
  data: {
    currentAnimation: string;
    frameTimer: number;
    currentFrame: number;
    animations: Map<string, Animation>;
  };
}

// Game state types
export interface GameState {
  isPaused: boolean;
  timeScale: number;
  gameTime: number;
}

// Network types (for multiplayer)
export interface NetworkMessage {
  type: string;
  data: unknown;
  timestamp: number;
}

export interface NetworkClient {
  connect(url: string): Promise<void>;
  disconnect(): void;
  send(message: NetworkMessage): void;
  onMessage(callback: (message: NetworkMessage) => void): void;
}

export interface NetworkServer {
  start(port: number): void;
  stop(): void;
  broadcast(message: NetworkMessage): void;
  onConnection(callback: (clientId: string) => void): void;
  onMessage(callback: (clientId: string, message: NetworkMessage) => void): void;
}