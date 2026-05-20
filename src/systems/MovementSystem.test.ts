import { describe, it, expect } from 'vitest';
import { ComponentStorage, EntityType } from '../ecs/ComponentStorage';
import { MovementSystem } from './MovementSystem';

describe('MovementSystem', () => {
  it('should update positions based on velocity and delta time', () => {
    const components = new ComponentStorage(10);
    const dt = 1.0;
    
    // Set up initial state for entity 0
    components.type[0] = EntityType.PLAYER;
    components.x[0] = 100;
    components.y[0] = 200;
    components.vx[0] = 10;
    components.vy[0] = -5;
    
    MovementSystem(components, dt, 1);
    
    expect(components.x[0]).toBe(110);
    expect(components.y[0]).toBe(195);
  });

  it('should update multiple entities', () => {
    const components = new ComponentStorage(10);
    const dt = 2.0;
    
    components.type[0] = EntityType.PLAYER;
    components.x[0] = 0;
    components.vx[0] = 5;
    
    components.type[1] = EntityType.PLAYER;
    components.x[1] = 10;
    components.vx[1] = 10;
    
    MovementSystem(components, dt, 2);
    
    expect(components.x[0]).toBe(10);
    expect(components.x[1]).toBe(30);
  });
});
