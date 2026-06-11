import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentStorage, EntityType } from '../ecs/ComponentStorage';
import { EntityManager } from '../ecs/EntityManager';
import { AISystem } from './AISystem';
import { ENEMY_SUBTYPE } from '../data/Registry';

function makeEngine(maxEntities = 50) {
  const em = new EntityManager(maxEntities);
  const components = new ComponentStorage(maxEntities);
  const mockSprites = new Map<number, any>();

  const engine: any = {
    em,
    components,
    player: -1,
    app: { stage: { addChild: vi.fn() } },
    renderSystem: {
      getSprite: (id: number) => mockSprites.get(id),
      setSprite: (id: number, sprite: any) => mockSprites.set(id, sprite),
    },
    spawnSystem: {
      spawnEnemyAt: vi.fn(),
    },
    mockSprites,
  };
  return engine;
}

describe('AISystem', () => {
  it('should move BASIC enemies directly towards the player', () => {
    const engine = makeEngine();
    const player = engine.em.createEntity();
    engine.player = player;
    engine.components.type[player] = EntityType.PLAYER;
    engine.components.x[player] = 100;
    engine.components.y[player] = 100;

    const enemy = engine.em.createEntity();
    engine.components.type[enemy]    = EntityType.ENEMY;
    engine.components.subType[enemy] = ENEMY_SUBTYPE.BASIC;
    engine.components.x[enemy] = 0;
    engine.components.y[enemy] = 0;

    AISystem(engine, 1);

    // direction (100,100) normalized * speed 2.0 ≈ 1.414
    expect(engine.components.vx[enemy]).toBeCloseTo(1.414, 2);
    expect(engine.components.vy[enemy]).toBeCloseTo(1.414, 2);
  });

  it('should not modify player velocity', () => {
    const engine = makeEngine();
    const player = engine.em.createEntity();
    engine.player = player;
    engine.components.type[player] = EntityType.PLAYER;
    engine.components.x[player] = 100;
    engine.components.y[player] = 100;
    engine.components.vx[player] = 0;
    engine.components.vy[player] = 0;

    AISystem(engine, 1);

    expect(engine.components.vx[player]).toBe(0);
    expect(engine.components.vy[player]).toBe(0);
  });

  it('RANGED enemy should flee when too close to player', () => {
    const engine = makeEngine();
    const player = engine.em.createEntity();
    engine.player = player;
    engine.components.type[player] = EntityType.PLAYER;
    engine.components.x[player] = 100;
    engine.components.y[player] = 100;

    const enemy = engine.em.createEntity();
    engine.components.type[enemy]    = EntityType.ENEMY;
    engine.components.subType[enemy] = ENEMY_SUBTYPE.RANGED;
    engine.components.x[enemy] = 110; // only 14px away
    engine.components.y[enemy] = 100;

    AISystem(engine, 1);

    // Should be fleeing → vx should be positive (moving away from player at x=100)
    expect(engine.components.vx[enemy]).toBeGreaterThan(0);
  });

  it('RANGED enemy should approach when far from player', () => {
    const engine = makeEngine();
    const player = engine.em.createEntity();
    engine.player = player;
    engine.components.type[player] = EntityType.PLAYER;
    engine.components.x[player] = 0;
    engine.components.y[player] = 0;

    const enemy = engine.em.createEntity();
    engine.components.type[enemy]    = EntityType.ENEMY;
    engine.components.subType[enemy] = ENEMY_SUBTYPE.RANGED;
    engine.components.x[enemy] = 500; // 500px away – far beyond preferred
    engine.components.y[enemy] = 0;

    AISystem(engine, 1);

    // Should be approaching → vx should be negative (moving towards player at x=0)
    expect(engine.components.vx[enemy]).toBeLessThan(0);
  });

  it('BOSS should chase slowly in phase 1 (timer < 240)', () => {
    const engine = makeEngine();
    const player = engine.em.createEntity();
    engine.player = player;
    engine.components.type[player] = EntityType.PLAYER;
    engine.components.x[player] = 0;
    engine.components.y[player] = 0;

    const boss = engine.em.createEntity();
    engine.components.type[boss]    = EntityType.ENEMY;
    engine.components.subType[boss] = ENEMY_SUBTYPE.BOSS;
    engine.components.x[boss] = 100;
    engine.components.y[boss] = 0;
    engine.components.timer[boss] = 0; // start of cycle
    const mockSprite = { scale: { set: vi.fn() } };
    engine.mockSprites.set(boss, mockSprite);

    AISystem(engine, 1);

    // Boss speed is 1.5, direction is (-1, 0)
    expect(engine.components.vx[boss]).toBeCloseTo(-1.5, 2);
    expect(engine.components.vy[boss]).toBeCloseTo(0, 2);
  });

  it('BOSS should stop and pulse scale in phase 2 (timer 240-270)', () => {
    const engine = makeEngine();
    const player = engine.em.createEntity();
    engine.player = player;
    engine.components.type[player] = EntityType.PLAYER;
    engine.components.x[player] = 0;
    engine.components.y[player] = 0;

    const boss = engine.em.createEntity();
    engine.components.type[boss]    = EntityType.ENEMY;
    engine.components.subType[boss] = ENEMY_SUBTYPE.BOSS;
    engine.components.x[boss] = 100;
    engine.components.y[boss] = 0;
    engine.components.timer[boss] = 239; // one tick before phase 2
    const mockSprite = { scale: { set: vi.fn() } };
    engine.mockSprites.set(boss, mockSprite);

    AISystem(engine, 1); // timer becomes 240 → enters phase 2

    expect(engine.components.vx[boss]).toBe(0);
    expect(engine.components.vy[boss]).toBe(0);
    expect(mockSprite.scale.set).toHaveBeenCalledWith(1.0); // progress=0 → scale=1.0
  });
});
