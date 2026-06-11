export enum EntityType {
  NONE = 0,
  PLAYER = 1,
  ENEMY = 2,
  PROJECTILE = 3,
  XP = 4,
  WEAPON = 5,
}

export class ComponentStorage {
  public x: Float32Array;
  public y: Float32Array;
  public vx: Float32Array;
  public vy: Float32Array;
  public health: Float32Array;
  public maxHealth: Float32Array;
  public radius: Float32Array;
  public damage: Float32Array;
  public subType: Uint16Array;
  public type: Uint8Array;
  public xpValue: Float32Array;
  public goldValue: Float32Array;
  public level: Uint8Array;
  public timer: Float32Array;
  public parent: Int32Array;
  public speedMult: Float32Array;

  constructor(maxEntities: number) {
    this.x = new Float32Array(maxEntities);
    this.y = new Float32Array(maxEntities);
    this.vx = new Float32Array(maxEntities);
    this.vy = new Float32Array(maxEntities);
    this.health = new Float32Array(maxEntities);
    this.maxHealth = new Float32Array(maxEntities);
    this.radius = new Float32Array(maxEntities);
    this.damage = new Float32Array(maxEntities);
    this.subType = new Uint16Array(maxEntities);
    this.type = new Uint8Array(maxEntities);
    this.xpValue = new Float32Array(maxEntities);
    this.goldValue = new Float32Array(maxEntities);
    this.level = new Uint8Array(maxEntities);
    this.timer = new Float32Array(maxEntities);
    
    // Initialize parent to -1 (meaning no parent)
    this.parent = new Int32Array(maxEntities);
    this.parent.fill(-1);

    // Default speed multiplier is 1x (no scaling)
    this.speedMult = new Float32Array(maxEntities);
    this.speedMult.fill(1.0);
  }
}
