import { describe, it, expect } from 'vitest';
import { ComponentStorage, EntityType } from '../ecs/ComponentStorage';
import { AISystem } from './AISystem';

describe('AISystem', () => {
  it('should move enemies towards the player', () => {
    const maxEntities = 10;
    const components = new ComponentStorage(maxEntities);
    const playerEntity = 0;
    const enemyEntity = 1;

    components.type[playerEntity] = EntityType.PLAYER;
    components.x[playerEntity] = 100;
    components.y[playerEntity] = 100;

    components.type[enemyEntity] = EntityType.ENEMY;
    components.x[enemyEntity] = 0;
    components.y[enemyEntity] = 0;

    AISystem(components, playerEntity, 1, 2);

    // Enemy should have velocity towards player
    // direction is (100, 100), normalized is (0.707, 0.707)
    expect(components.vx[enemyEntity]).toBeCloseTo(0.707, 3);
    expect(components.vy[enemyEntity]).toBeCloseTo(0.707, 3);
  });

  it('should not move the player', () => {
    const maxEntities = 10;
    const components = new ComponentStorage(maxEntities);
    const playerEntity = 0;

    components.type[playerEntity] = EntityType.PLAYER;
    components.x[playerEntity] = 100;
    components.y[playerEntity] = 100;
    components.vx[playerEntity] = 0;
    components.vy[playerEntity] = 0;

    AISystem(components, playerEntity, 1, 1);

    expect(components.vx[playerEntity]).toBe(0);
    expect(components.vy[playerEntity]).toBe(0);
  });
});
