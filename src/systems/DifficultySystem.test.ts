import { describe, it, expect, beforeEach } from 'vitest';
import { DifficultySystem } from './DifficultySystem';
import { REGISTRY } from '../data/Registry';

const TICKS_PER_MINUTE = 60 * 60; // 3600 ticks

describe('DifficultySystem', () => {
  let ds: DifficultySystem;

  beforeEach(() => {
    ds = new DifficultySystem();
  });

  it('spawnInterval starts at spawnIntervalMax at t=0', () => {
    expect(ds.spawnInterval).toBe(REGISTRY.difficulty.spawnIntervalMax);
  });

  it('spawnInterval is lower after 3 minutes than at start', () => {
    const start = ds.spawnInterval;
    ds.update(3 * TICKS_PER_MINUTE);
    expect(ds.spawnInterval).toBeLessThan(start);
  });

  it('spawnInterval never drops below spawnIntervalMin', () => {
    // Fast-forward 20 minutes worth of ticks
    ds.update(20 * TICKS_PER_MINUTE);
    expect(ds.spawnInterval).toBeGreaterThanOrEqual(REGISTRY.difficulty.spawnIntervalMin);
  });

  it('spawnInterval is exactly spawnIntervalMax at t=0 and decreases monotonically', () => {
    const intervals: number[] = [];
    for (let m = 0; m <= 6; m++) {
      const fresh = new DifficultySystem();
      fresh.update(m * TICKS_PER_MINUTE);
      intervals.push(fresh.spawnInterval);
    }
    for (let i = 1; i < intervals.length; i++) {
      expect(intervals[i]).toBeLessThanOrEqual(intervals[i - 1]);
    }
  });

  it('statMultiplier is 1.0 at t=0', () => {
    expect(ds.statMultiplier).toBeCloseTo(1.0, 5);
  });

  it('statMultiplier is ~1.30 at 2 minutes', () => {
    ds.update(2 * TICKS_PER_MINUTE);
    // 1 + 0.15 * 2 = 1.30
    expect(ds.statMultiplier).toBeCloseTo(1.30, 2);
  });

  it('statMultiplier grows linearly with elapsed minutes', () => {
    ds.update(4 * TICKS_PER_MINUTE);
    // 1 + 0.15 * 4 = 1.60
    expect(ds.statMultiplier).toBeCloseTo(1.60, 2);
  });

  it('threatLevel is 1 at t=0', () => {
    expect(ds.threatLevel).toBe(1);
  });

  it('threatLevel is 4 at minute 3', () => {
    ds.update(3 * TICKS_PER_MINUTE);
    expect(ds.threatLevel).toBe(4);
  });

  it('threatLevel is capped at 5', () => {
    ds.update(20 * TICKS_PER_MINUTE);
    expect(ds.threatLevel).toBe(5);
  });

  it('bossInterval halves after swarmSurgeMinute', () => {
    const early = ds.bossInterval; // before surge
    ds.update(REGISTRY.difficulty.swarmSurgeMinute * TICKS_PER_MINUTE);
    const late = ds.bossInterval;
    expect(late).toBe(early / 2);
  });

  it('reset restores elapsed time to zero', () => {
    ds.update(10 * TICKS_PER_MINUTE);
    ds.reset();
    expect(ds.elapsedMinutes).toBe(0);
    expect(ds.spawnInterval).toBe(REGISTRY.difficulty.spawnIntervalMax);
    expect(ds.threatLevel).toBe(1);
  });
});
