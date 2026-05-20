import { describe, it, expect } from 'vitest';
import { ComponentStorage } from './ComponentStorage';

describe('ComponentStorage', () => {
  it('should store and retrieve values', () => {
    const storage = new ComponentStorage(100);
    storage.x[5] = 10.5;
    expect(storage.x[5]).toBe(10.5);
  });

  it('should initialize level, timer, and parent components correctly', () => {
    const storage = new ComponentStorage(10);
    expect(storage.level[0]).toBe(0);
    expect(storage.timer[0]).toBe(0);
    expect(storage.parent[0]).toBe(-1); // parent defaults to -1

    storage.level[2] = 5;
    storage.timer[2] = 12.3;
    storage.parent[2] = 42;

    expect(storage.level[2]).toBe(5);
    expect(storage.timer[2]).toBeCloseTo(12.3);
    expect(storage.parent[2]).toBe(42);
  });
});
