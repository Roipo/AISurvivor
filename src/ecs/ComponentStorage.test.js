import { describe, it, expect } from 'vitest';
import { ComponentStorage } from './ComponentStorage';
describe('ComponentStorage', () => {
    it('should store and retrieve values', () => {
        const storage = new ComponentStorage(100);
        storage.x[5] = 10.5;
        expect(storage.x[5]).toBe(10.5);
    });
});
