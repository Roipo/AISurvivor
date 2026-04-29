export class EntityManager {
    maxEntities;
    nextId = 0;
    constructor(maxEntities) {
        this.maxEntities = maxEntities;
    }
    createEntity() {
        if (this.nextId >= this.maxEntities)
            throw new Error('Max entities reached');
        return this.nextId++;
    }
}
