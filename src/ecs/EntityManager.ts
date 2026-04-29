export class EntityManager {
  private nextId = 0;
  constructor(public readonly maxEntities: number) {}
  createEntity(): number {
    if (this.nextId >= this.maxEntities) throw new Error('Max entities reached');
    return this.nextId++;
  }
}
