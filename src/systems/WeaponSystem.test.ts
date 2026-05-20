import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentStorage, EntityType } from '../ecs/ComponentStorage';
import { EntityManager } from '../ecs/EntityManager';
import { WeaponSystem } from './WeaponSystem';

describe('WeaponSystem', () => {
  let components: ComponentStorage;
  let em: EntityManager;
  let weaponSystem: WeaponSystem;

  beforeEach(() => {
    em = new EntityManager(100);
    components = new ComponentStorage(100);
    weaponSystem = new WeaponSystem();
  });

  it('should spawn a projectile moving towards the nearest enemy', () => {
    const player = em.createEntity();
    components.type[player] = EntityType.PLAYER;
    components.x[player] = 0;
    components.y[player] = 0;

    const enemy = em.createEntity();
    components.type[enemy] = EntityType.ENEMY;
    components.x[enemy] = 100;
    components.y[enemy] = 0;

    const weapon = em.createEntity();
    components.type[weapon] = EntityType.WEAPON;
    components.subType[weapon] = 0; // WAND
    components.level[weapon] = 1;
    components.parent[weapon] = player;
    components.timer[weapon] = 0;

    // We need a mock engine or at least the parts WeaponSystem needs
    const mockEngine = {
      em,
      components,
      player,
      app: { stage: { addChild: () => {} } },
      renderSystem: { setSprite: () => {} }
    } as any;

    weaponSystem.update(mockEngine, 40); // Trigger spawn (WAND interval is 40)

    // Check if a projectile was spawned
    let projectileFound = false;
    for (let i = 0; i < em.count; i++) {
      if (components.type[i] === EntityType.PROJECTILE) {
        projectileFound = true;
        expect(components.x[i]).toBe(0);
        expect(components.y[i]).toBe(0);
        expect(components.vx[i]).toBeGreaterThan(0);
        expect(components.vy[i]).toBe(0);
        break;
      }
    }
    expect(projectileFound).toBe(true);
  });
});
