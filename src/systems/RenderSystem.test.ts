import { describe, it, expect, vi } from 'vitest';
import { RenderSystem } from './RenderSystem';
import { ComponentStorage } from '../ecs/ComponentStorage';
import * as PIXI from 'pixi.js';

// Mock PIXI.Sprite
vi.mock('pixi.js', () => {
  return {
    Sprite: vi.fn().mockImplementation(() => ({
      x: 0,
      y: 0,
    })),
  };
});

describe('RenderSystem', () => {
  it('should synchronize sprite positions with components', () => {
    const maxEntities = 10;
    const renderSystem = new RenderSystem(maxEntities);
    const components = new ComponentStorage(maxEntities);
    
    const mockSprite = new PIXI.Sprite();
    const entity = 0;
    
    renderSystem.setSprite(entity, mockSprite);
    
    components.type[entity] = 1; // Mark active
    components.x[entity] = 100;
    components.y[entity] = 200;
    
    renderSystem.update(components);
    
    expect(mockSprite.x).toBe(100);
    expect(mockSprite.y).toBe(200);
  });

  it('should only update entities with sprites', () => {
    const maxEntities = 10;
    const renderSystem = new RenderSystem(maxEntities);
    const components = new ComponentStorage(maxEntities);
    
    const mockSprite = new PIXI.Sprite();
    renderSystem.setSprite(0, mockSprite);
    
    components.type[0] = 1; // Mark active
    components.x[0] = 50;
    components.y[0] = 60;
    components.x[1] = 100;
    components.y[1] = 110;
    
    renderSystem.update(components);
    
    expect(mockSprite.x).toBe(50);
    expect(mockSprite.y).toBe(60);
    // Entity 1 has no sprite, so nothing to check there except that it didn't crash
  });
});
