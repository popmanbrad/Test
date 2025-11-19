import { describe, it, expect } from 'vitest';
import { EventBus } from '../../../client/src/engine/EventBus';
import { Scene } from '../../../client/src/engine/Scene';

describe('Basic Engine Tests', () => {
  it('should create event bus', () => {
    const eventBus = new EventBus();
    expect(eventBus).toBeDefined();
  });

  it('should create scene', () => {
    const scene = new Scene();
    expect(scene).toBeDefined();
    expect(scene.getEntityCount()).toBe(0);
  });

  it('should create entity in scene', () => {
    const scene = new Scene();
    const entity = scene.createEntity({
      x: 100,
      y: 100,
      width: 64,
      height: 64,
      sprite: 'test'
    });
    
    expect(entity).toBeDefined();
    expect(scene.getEntityCount()).toBe(1);
  });

  it('should handle event bus communication', () => {
    const eventBus = new EventBus();
    let received = false;
    
    eventBus.on('test', () => {
      received = true;
    });
    
    eventBus.emit('test');
    expect(received).toBe(true);
  });
});