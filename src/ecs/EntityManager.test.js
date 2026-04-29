import { describe, it, expect } from 'vitest';
import { EntityManager } from './EntityManager';
describe('EntityManager', () => {
    it('should create unique entity IDs', () => {
        const em = new EntityManager(100);
        const e1 = em.createEntity();
        const e2 = em.createEntity();
        expect(e1).toBe(0);
        expect(e2).toBe(1);
    });
    it('should throw error when max entities reached', () => {
        const em = new EntityManager(2);
        em.createEntity();
        em.createEntity();
        expect(() => em.createEntity()).toThrow('Max entities reached');
    });
});
