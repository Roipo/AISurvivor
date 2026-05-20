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
import { REGISTRY } from './data/Registry';
import { GlobalState } from './state/GlobalState';
import { Shop } from './ui/Shop';

export enum GameState {
  SHOP,
  PLAYING,
  GAME_OVER
}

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
  public globalState: GlobalState;
  public shop: Shop;
  public player: number = -1;
  public state: GameState = GameState.SHOP;
  public playerSpeedBonus: number = 0;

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
    this.globalState = new GlobalState();
    this.shop = new Shop();

    this.xpSystem.onLevelUp = () => {
      this.levelUpUI.show(this, () => {
        console.log("Upgrade selected!");
      });
    };
  }

  async init() {
    await this.app.init({ background: '#1099bb', resizeTo: window });
    document.body.appendChild(this.app.canvas);

    this.showShop();

    this.app.ticker.add((ticker) => this.update(ticker.deltaTime));
  }

  showShop() {
    this.state = GameState.SHOP;
    this.hud.hide();
    this.shop.show(this.globalState, () => {
      this.startMission();
    });
  }

  startMission() {
    this.reset();
    this.state = GameState.PLAYING;
    this.hud.show();

    // Create Player
    this.player = this.em.createEntity();
    this.components.x[this.player] = window.innerWidth / 2;
    this.components.y[this.player] = window.innerHeight / 2;
    
    // Apply meta-upgrades
    const healthBonus = this.globalState.getUpgradeLevel('health') * REGISTRY.metaUpgrades.health.bonusPerLevel;
    this.components.health[this.player] = REGISTRY.player.health + healthBonus;
    this.components.maxHealth[this.player] = REGISTRY.player.health + healthBonus;
    this.components.radius[this.player] = REGISTRY.player.radius;
    this.components.type[this.player] = EntityType.PLAYER;

    const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
    sprite.width = REGISTRY.player.radius * 2;
    sprite.height = REGISTRY.player.radius * 2;
    sprite.anchor.set(0.5);
    sprite.tint = REGISTRY.player.color;
    this.app.stage.addChild(sprite);
    this.renderSystem.setSprite(this.player, sprite);

    // Spawn default weapon (WAND)
    try {
      const defaultWeapon = this.em.createEntity();
      this.components.type[defaultWeapon] = EntityType.WEAPON;
      this.components.subType[defaultWeapon] = 0; // WAND is 0
      this.components.level[defaultWeapon] = 1;
      this.components.parent[defaultWeapon] = this.player;
      this.components.timer[defaultWeapon] = 0; // ready to fire immediately
    } catch (e) {
      console.warn("Could not spawn default weapon:", e);
    }
  }

  reset() {
    // Clear all sprites
    const sprites = this.renderSystem.getAllSprites();
    for (let i = 0; i < sprites.length; i++) {
      const s = sprites[i];
      if (s) {
        this.app.stage.removeChild(s);
        s.destroy();
      }
    }
    this.renderSystem.clear();
    this.em.reset();
    for (let i = 0; i < this.components.type.length; i++) {
      this.components.type[i] = EntityType.NONE;
      this.components.level[i] = 0;
      this.components.timer[i] = 0;
      this.components.parent[i] = -1;
    }
    this.player = -1;
    // Reset XP System state
    this.xpSystem.playerXP = 0;
    this.xpSystem.playerLevel = 1;
    this.xpSystem.xpToNextLevel = REGISTRY.player.startingXPToNextLevel;
  }

  update(dt: number) {
    if (this.state !== GameState.PLAYING) return;

    if (this.player !== -1) {
      const metaSpeedBonus = this.globalState.getUpgradeLevel('speed') * REGISTRY.metaUpgrades.speed.bonusPerLevel;
      const { vx, vy } = this.inputSystem.getVelocity(REGISTRY.player.speed + metaSpeedBonus + this.playerSpeedBonus);
      this.components.vx[this.player] = vx;
      this.components.vy[this.player] = vy;

      // Enemy AI
      AISystem(this.components, this.player, this.em.count);
      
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

      // Check Death
      if (this.components.health[this.player] <= 0) {
        this.showShop();
      }
    }

    MovementSystem(this.components, dt, this.em.count);
    this.renderSystem.update(this.components, dt);
  }
}
