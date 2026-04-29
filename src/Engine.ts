import * as PIXI from 'pixi.js';
import { EntityManager } from './ecs/EntityManager';
import { ComponentStorage, EntityType } from './ecs/ComponentStorage';
import { MovementSystem } from './systems/MovementSystem';
import { RenderSystem } from './systems/RenderSystem';
import { InputSystem } from './systems/InputSystem';
import { AISystem } from './systems/AISystem';
import { SpawnSystem } from './systems/SpawnSystem';
import { WeaponSystem } from './systems/WeaponSystem';
import { CollisionSystem } from './systems/CollisionSystem';
import { XPSystem } from './systems/XPSystem';
import { HUD } from './ui/HUD';
import { LevelUpUI } from './ui/LevelUpUI';

export class Engine {
  public app: PIXI.Application;
  public em: EntityManager;
  public components: ComponentStorage;
  public renderSystem: RenderSystem;
  public inputSystem: InputSystem;
  public spawnSystem: SpawnSystem;
  public weaponSystem: WeaponSystem;
  public xpSystem: XPSystem;
  public hud: HUD;
  public levelUpUI: LevelUpUI;
  public player: number = -1;

  constructor() {
    this.app = new PIXI.Application();
    this.em = new EntityManager(10000);
    this.components = new ComponentStorage(10000);
    this.renderSystem = new RenderSystem(10000);
    this.inputSystem = new InputSystem();
    this.spawnSystem = new SpawnSystem();
    this.weaponSystem = new WeaponSystem();
    this.xpSystem = new XPSystem();
    this.hud = new HUD();
    this.levelUpUI = new LevelUpUI();

    this.xpSystem.onLevelUp = () => {
      this.levelUpUI.show(this, () => {
        console.log("Upgrade selected!");
      });
    };
  }

  async init() {
    await this.app.init({ background: '#1099bb', resizeTo: window });
    document.body.appendChild(this.app.canvas);

    // Create Player
    this.player = this.em.createEntity();
    this.components.x[this.player] = window.innerWidth / 2;
    this.components.y[this.player] = window.innerHeight / 2;
    this.components.health[this.player] = 100;
    this.components.type[this.player] = EntityType.PLAYER;

    const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
    sprite.width = 32;
    sprite.height = 32;
    sprite.anchor.set(0.5);
    sprite.tint = 0x00ff00; // Green for player
    this.app.stage.addChild(sprite);
    this.renderSystem.setSprite(this.player, sprite);

    this.app.ticker.add((ticker) => this.update(ticker.deltaTime));
  }

  update(dt: number) {
    if (this.player !== -1) {
      const { vx, vy } = this.inputSystem.getVelocity(5);
      this.components.vx[this.player] = vx;
      this.components.vy[this.player] = vy;

      // Enemy AI
      AISystem(this.components, this.player, 2, this.em.count);
      
      // Spawning
      this.spawnSystem.update(this, dt);

      // Weapons
      this.weaponSystem.update(this, dt);

      // Collisions
      CollisionSystem(this, dt);

      // XP
      this.xpSystem.update(this, dt);

      // UI
      this.hud.update(this);
    }

    MovementSystem(this.components, dt, this.em.count);
    this.renderSystem.update(this.components);
  }
}
