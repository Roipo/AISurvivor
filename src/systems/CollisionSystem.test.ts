import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentStorage, EntityType } from '../ecs/ComponentStorage';
import { EntityManager } from '../ecs/EntityManager';
import { CollisionSystem } from './CollisionSystem';
import { ENEMY_SUBTYPE } from '../data/Registry';

describe('CollisionSystem', () => {
  let components: ComponentStorage;
  let em: EntityManager;
  let mockSprites: Map<number, any>;
  let mockEngine: any;

  beforeEach(() => {
    em = new EntityManager(100);
    components = new ComponentStorage(100);
    mockSprites = new Map();

    mockEngine = {
      em,
      components,
      player: -1,
      app: { stage: { addChild: () => {} } },
      renderSystem: {
        getSprite: (id: number) => mockSprites.get(id),
        setSprite: (id: number, sprite: any) => mockSprites.set(id, sprite)
      },
      spawnSystem: {
        spawnEnemyAt: vi.fn()
      }
    } as any;
  });

  it('should deactivate standard projectiles on enemy collision and deal damage', () => {
    const enemy = em.createEntity();
    components.type[enemy] = EntityType.ENEMY;
    components.x[enemy] = 0;
    components.y[enemy] = 0;
    components.radius[enemy] = 10;
    components.health[enemy] = 10;

    const proj = em.createEntity();
    components.type[proj] = EntityType.PROJECTILE;
    components.subType[proj] = 0; // WAND
    components.x[proj] = 5;
    components.y[proj] = 5;
    components.radius[proj] = 5;
    components.damage[proj] = 3;

    mockSprites.set(proj, { visible: true });

    CollisionSystem(mockEngine, 1);

    expect(components.health[enemy]).toBe(7); // 10 - 3 damage
    expect(components.type[proj]).toBe(EntityType.NONE); // Deactivated
    expect(mockSprites.get(proj).visible).toBe(false); // Sprite hidden
  });

  it('should NOT deactivate ORBITAL shield projectiles on collision, but still deal damage', () => {
    const enemy = em.createEntity();
    components.type[enemy] = EntityType.ENEMY;
    components.x[enemy] = 0;
    components.y[enemy] = 0;
    components.radius[enemy] = 10;
    components.health[enemy] = 10;

    const shield = em.createEntity();
    components.type[shield] = EntityType.PROJECTILE;
    components.subType[shield] = 1; // ORBITAL
    components.x[shield] = 5;
    components.y[shield] = 5;
    components.radius[shield] = 5;
    components.damage[shield] = 4;

    const sprite = { visible: true };
    mockSprites.set(shield, sprite);

    CollisionSystem(mockEngine, 1);

    expect(components.health[enemy]).toBe(6); // 10 - 4 damage
    expect(components.type[shield]).toBe(EntityType.PROJECTILE); // NOT deactivated!
    expect(sprite.visible).toBe(true); // Sprite STILL visible!
  });

  it('should skip AOE_STRIKE visual explosion projectiles and NOT check collision/deal damage', () => {
    const enemy = em.createEntity();
    components.type[enemy] = EntityType.ENEMY;
    components.x[enemy] = 0;
    components.y[enemy] = 0;
    components.radius[enemy] = 10;
    components.health[enemy] = 10;

    const explosion = em.createEntity();
    components.type[explosion] = EntityType.PROJECTILE;
    components.subType[explosion] = 2; // AOE_STRIKE visual
    components.x[explosion] = 5;
    components.y[explosion] = 5;
    components.radius[explosion] = 5;
    components.damage[explosion] = 10;

    const sprite = { visible: true };
    mockSprites.set(explosion, sprite);

    CollisionSystem(mockEngine, 1);

    expect(components.health[enemy]).toBe(10); // Untouched
    expect(components.type[explosion]).toBe(EntityType.PROJECTILE); // Untouched
    expect(sprite.visible).toBe(true); // Untouched
  });

  it('should deal segment-based continuous ticking damage for lasers', () => {
    const enemy = em.createEntity();
    components.type[enemy] = EntityType.ENEMY;
    components.x[enemy] = 0;
    components.y[enemy] = 50;
    components.radius[enemy] = 10;
    components.health[enemy] = 100;

    const laser = em.createEntity();
    components.type[laser] = EntityType.PROJECTILE;
    components.subType[laser] = 6; // LASER_BEAM
    components.x[laser] = 0;
    components.y[laser] = 0;
    components.vx[laser] = Math.PI / 2; // Pointing down
    components.vy[laser] = 100; // 100px range
    components.radius[laser] = 10;
    components.damage[laser] = 20;

    CollisionSystem(mockEngine, 0.5);

    expect(components.health[enemy]).toBe(90); // 100 - (20 * 0.5)
    expect(components.type[laser]).toBe(EntityType.PROJECTILE); // Not deactivated
  });

  it('should detonate mine on trigger, apply radial splash damage, spawn explosion, and deactivate', () => {
    // Enemy 1: close to trigger mine
    const enemy1 = em.createEntity();
    components.type[enemy1] = EntityType.ENEMY;
    components.x[enemy1] = 0;
    components.y[enemy1] = 3;
    components.radius[enemy1] = 10;
    components.health[enemy1] = 100;

    // Enemy 2: outside trigger radius but inside blast radius
    const enemy2 = em.createEntity();
    components.type[enemy2] = EntityType.ENEMY;
    components.x[enemy2] = 0;
    components.y[enemy2] = 20;
    components.radius[enemy2] = 10;
    components.health[enemy2] = 100;

    // Enemy 3: outside blast radius
    const enemy3 = em.createEntity();
    components.type[enemy3] = EntityType.ENEMY;
    components.x[enemy3] = 0;
    components.y[enemy3] = 100;
    components.radius[enemy3] = 10;
    components.health[enemy3] = 100;

    const mine = em.createEntity();
    components.type[mine] = EntityType.PROJECTILE;
    components.subType[mine] = 5; // MINE_LAYING
    components.x[mine] = 0;
    components.y[mine] = 0;
    components.radius[mine] = 5; // Trigger radius
    components.timer[mine] = 30; // Blast radius stored in timer
    components.damage[mine] = 50;

    const sprite = { visible: true };
    mockSprites.set(mine, sprite);

    CollisionSystem(mockEngine, 1);

    expect(components.health[enemy1]).toBe(50); // Takes splash damage
    expect(components.health[enemy2]).toBe(50); // Takes splash damage
    expect(components.health[enemy3]).toBe(100); // Unharmed
    expect(components.type[mine]).toBe(EntityType.NONE); // Mine deactivated
    expect(sprite.visible).toBe(false); // Sprite hidden

    // Check if visual explosion was created
    let foundExplosion = false;
    for (let k = 0; k < em.count; k++) {
      if (components.type[k] === EntityType.PROJECTILE && components.subType[k] === 2) {
        if (components.x[k] === 0 && components.y[k] === 0 && components.radius[k] === 30) {
          foundExplosion = true;
          break;
        }
      }
    }
    expect(foundExplosion).toBe(true);
  });

  it('should support standard projectile multi-hit pierce count reductions', () => {
    const enemy1 = em.createEntity();
    components.type[enemy1] = EntityType.ENEMY;
    components.x[enemy1] = 2;
    components.y[enemy1] = 2;
    components.radius[enemy1] = 10;
    components.health[enemy1] = 100;

    const enemy2 = em.createEntity();
    components.type[enemy2] = EntityType.ENEMY;
    components.x[enemy2] = -2;
    components.y[enemy2] = -2;
    components.radius[enemy2] = 10;
    components.health[enemy2] = 100;

    const proj = em.createEntity();
    components.type[proj] = EntityType.PROJECTILE;
    components.subType[proj] = 0; // WAND
    components.x[proj] = 0;
    components.y[proj] = 0;
    components.radius[proj] = 5;
    components.damage[proj] = 25;
    components.health[proj] = 2; // Pierce of 2!

    const sprite = { visible: true };
    mockSprites.set(proj, sprite);

    CollisionSystem(mockEngine, 1);

    expect(components.health[enemy1]).toBe(75);
    expect(components.health[enemy2]).toBe(75);
    expect(components.type[proj]).toBe(EntityType.NONE); // Deactivated after both hits
    expect(sprite.visible).toBe(false);
  });

  it('SPLITTER death should call spawnEnemyAt twice for MINI_SPLITTER', () => {
    const proj = em.createEntity();
    components.type[proj]    = EntityType.PROJECTILE;
    components.subType[proj] = 0; // WAND
    components.x[proj] = 0;
    components.y[proj] = 0;
    components.radius[proj] = 20;
    components.damage[proj] = 999;
    components.health[proj] = 1;

    const splitter = em.createEntity();
    components.type[splitter]    = EntityType.ENEMY;
    components.subType[splitter] = ENEMY_SUBTYPE.SPLITTER;
    components.x[splitter] = 0;
    components.y[splitter] = 0;
    components.radius[splitter] = 16;
    components.health[splitter] = 1;

    mockSprites.set(proj, { visible: true });
    mockSprites.set(splitter, { visible: true });

    CollisionSystem(mockEngine, 1);

    expect(components.type[splitter]).toBe(EntityType.NONE); // Splitter killed
    expect(mockEngine.spawnSystem.spawnEnemyAt).toHaveBeenCalledTimes(2);
    expect(mockEngine.spawnSystem.spawnEnemyAt).toHaveBeenCalledWith(
      mockEngine, ENEMY_SUBTYPE.MINI_SPLITTER, expect.any(Number), expect.any(Number)
    );
  });

  it('ranged bullet should damage player and deactivate on contact', () => {
    mockEngine.player = em.createEntity();
    components.type[mockEngine.player]   = EntityType.PLAYER;
    components.x[mockEngine.player]      = 0;
    components.y[mockEngine.player]      = 0;
    components.radius[mockEngine.player] = 16;
    components.health[mockEngine.player] = 100;

    const bullet = em.createEntity();
    components.type[bullet]    = EntityType.PROJECTILE;
    components.subType[bullet] = 10; // RANGED_BULLET
    components.x[bullet]       = 5;
    components.y[bullet]       = 0;
    components.radius[bullet]  = 5;
    components.damage[bullet]  = 8;
    components.health[bullet]  = 1;

    const bSprite = { visible: true };
    mockSprites.set(bullet, bSprite);

    CollisionSystem(mockEngine, 1);

    expect(components.health[mockEngine.player]).toBe(92); // 100 - 8
    expect(components.type[bullet]).toBe(EntityType.NONE); // Deactivated
    expect(bSprite.visible).toBe(false);
  });
});
