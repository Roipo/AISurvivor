export class ComponentStorage {
    x;
    y;
    vx;
    vy;
    health;
    constructor(maxEntities) {
        this.x = new Float32Array(maxEntities);
        this.y = new Float32Array(maxEntities);
        this.vx = new Float32Array(maxEntities);
        this.vy = new Float32Array(maxEntities);
        this.health = new Float32Array(maxEntities);
    }
}
