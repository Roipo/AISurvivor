export enum EntityType {
  NONE = 0,
  PLAYER = 1,
  ENEMY = 2,
  PROJECTILE = 3,
  XP = 4,
}

export class ComponentStorage {
  public x: Float32Array;
  public y: Float32Array;
  public vx: Float32Array;
  public vy: Float32Array;
  public health: Float32Array;
  public type: Uint8Array;
  public xpValue: Float32Array;

  constructor(maxEntities: number) {
    this.x = new Float32Array(maxEntities);
    this.y = new Float32Array(maxEntities);
    this.vx = new Float32Array(maxEntities);
    this.vy = new Float32Array(maxEntities);
    this.health = new Float32Array(maxEntities);
    this.type = new Uint8Array(maxEntities);
    this.xpValue = new Float32Array(maxEntities);
  }
}
