import { describe, it, expect } from 'vitest';
import { REGISTRY } from './Registry';

describe('Registry', () => {
  it('should have PLAYER data with color', () => {
    expect(REGISTRY.player).toBeDefined();
    expect(REGISTRY.player.color).toBe(0x00ff00);
    expect(REGISTRY.player.pickupRadius).toBe(100);
  });

  it('should have BASIC enemy archetype', () => {
    expect(REGISTRY.enemies.BASIC).toBeDefined();
    expect(REGISTRY.enemies.BASIC.id).toBe('BASIC');
    expect(REGISTRY.enemies.BASIC.health).toBeGreaterThan(0);
  });

  it('should have WAND weapon archetype with color', () => {
    expect(REGISTRY.weapons.WAND).toBeDefined();
    expect(REGISTRY.weapons.WAND.id).toBe('WAND');
    expect(REGISTRY.weapons.WAND.damage).toBeGreaterThan(0);
    expect(REGISTRY.weapons.WAND.color).toBe(0xffff00);
    expect(REGISTRY.weapons.WAND.behavior).toBe('WAND');
  });

  it('should have all expanded weapon archetypes and behaviors', () => {
    expect(REGISTRY.weapons.ORBITAL).toBeDefined();
    expect(REGISTRY.weapons.ORBITAL.behavior).toBe('ORBITAL');
    expect(REGISTRY.weapons.ORBITAL.damageScale).toBe(0.25);

    expect(REGISTRY.weapons.AOE_STRIKE).toBeDefined();
    expect(REGISTRY.weapons.AOE_STRIKE.behavior).toBe('AOE_STRIKE');
    expect(REGISTRY.weapons.AOE_STRIKE.radiusScale).toBe(0.15);

    expect(REGISTRY.weapons.DIRECTIONAL_SPREAD).toBeDefined();
    expect(REGISTRY.weapons.DIRECTIONAL_SPREAD.behavior).toBe('DIRECTIONAL_SPREAD');
    expect(REGISTRY.weapons.DIRECTIONAL_SPREAD.intervalScale).toBe(-0.05);
  });

  it('should have difficulty configuration', () => {
    expect(REGISTRY.difficulty).toBeDefined();
    expect(REGISTRY.difficulty.spawnIntervalMin).toBe(8);
    expect(REGISTRY.difficulty.spawnIntervalMax).toBe(20);
    expect(REGISTRY.difficulty.spawnDistance).toBe(600);
  });

  it('should have metaUpgrades', () => {
    expect(REGISTRY.metaUpgrades.health).toBeDefined();
    expect(REGISTRY.metaUpgrades.speed).toBeDefined();
    expect(REGISTRY.metaUpgrades.health.costBase).toBe(100);
  });

  it('should have inGameUpgrades', () => {
    expect(REGISTRY.inGameUpgrades).toBeInstanceOf(Array);
    expect(REGISTRY.inGameUpgrades.length).toBeGreaterThan(0);
    expect(REGISTRY.inGameUpgrades[0].id).toBe('health_up');
  });
});
