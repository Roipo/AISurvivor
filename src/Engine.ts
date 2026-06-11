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
import { DifficultySystem } from './systems/DifficultySystem';
import { ThemeManager } from './ui/ThemeManager';
import { MainMenu } from './ui/MainMenu';
import { LevelSelectUI } from './ui/LevelSelectUI';
import { LevelCompleteUI } from './ui/LevelCompleteUI';

export enum GameState {
  MAIN_MENU,
  LEVEL_SELECT,
  SHOP,
  PLAYING,
  LEVEL_COMPLETE,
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
  public themeManager: ThemeManager;
  public mainMenu: MainMenu;
  public levelSelectUI: LevelSelectUI;
  public levelCompleteUI: LevelCompleteUI;
  public player: number = -1;
  public state: GameState = GameState.MAIN_MENU;
  public playerSpeedBonus: number = 0;
  public difficultySystem: DifficultySystem;
  
  public currentLevelId: string = 'STAGE_1';
  public kills: number = 0;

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
    this.themeManager = new ThemeManager();
    this.mainMenu = new MainMenu();
    this.levelSelectUI = new LevelSelectUI();
    this.levelCompleteUI = new LevelCompleteUI();
    this.difficultySystem = new DifficultySystem();

    this.xpSystem.onLevelUp = () => {
      this.levelUpUI.show(this, () => {
        console.log("Upgrade selected!");
      });
    };
  }

  async init() {
    // Apply saved theme before canvas init so bg color matches
    this.themeManager.init();
    const initialBg = this.themeManager.getCurrentTheme().canvasBg;

    await this.app.init({ background: initialBg, resizeTo: window });
    document.body.appendChild(this.app.canvas);

    // Keep PIXI canvas bg in sync with theme changes
    this.themeManager.onThemeChange((theme) => {
      this.app.renderer.background.color = theme.canvasBg;
    });

    this.showMainMenu();

    this.app.ticker.add((ticker) => this.update(ticker.deltaTime));
  }

  showMainMenu() {
    this.state = GameState.MAIN_MENU;
    this.hud.hide();
    this.mainMenu.show(
      this.globalState,
      this.themeManager,
      () => this.showLevelSelect(),   // New Game
      () => this.showLevelSelect(),   // Continue
    );
  }

  showLevelSelect() {
    this.state = GameState.LEVEL_SELECT;
    this.levelSelectUI.show(
      this.globalState,
      this.themeManager,
      (levelId) => {
        this.currentLevelId = levelId;
        this.showShop();
      },
      () => this.showMainMenu()
    );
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

    // Pre-spawn an opening pack so the screen isn't empty on day 1
    const OPENING_COUNT = 8;
    for (let k = 0; k < OPENING_COUNT; k++) {
      const angle = (k / OPENING_COUNT) * Math.PI * 2;
      this.spawnSystem.spawnSingleEnemy(this, 0 /* BASIC */, angle);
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
    // Reset difficulty
    this.difficultySystem.reset();
    this.spawnSystem.reset();
    this.playerSpeedBonus = 0;
    this.kills = 0;
  }

  update(dt: number) {
    if (this.state !== GameState.PLAYING) return;

    if (this.player !== -1) {
      const metaSpeedBonus = this.globalState.getUpgradeLevel('speed') * REGISTRY.metaUpgrades.speed.bonusPerLevel;
      const { vx, vy } = this.inputSystem.getVelocity(REGISTRY.player.speed + metaSpeedBonus + this.playerSpeedBonus);
      this.components.vx[this.player] = vx;
      this.components.vy[this.player] = vy;

      // Difficulty (must tick before spawning)
      this.difficultySystem.update(dt);

      // Enemy AI
      AISystem(this, dt);
      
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
        this.showMainMenu();
      } else {
        // Check Level Completion Target
        const currentLevel = REGISTRY.levels[this.currentLevelId];
        if (currentLevel) {
          const target = currentLevel.completionTarget;
          let completed = false;
          
          if (target.type === 'TIME' && this.difficultySystem.elapsedMinutes >= target.minutes) {
            completed = true;
          } else if (target.type === 'SCORE' && this.kills >= target.amount) { // Treat score as kills for now
            completed = true;
          }

          if (completed) {
            this.handleLevelComplete();
          }
        }
      }
    }

    MovementSystem(this.components, dt, this.em.count);
    this.renderSystem.update(this.components, dt);
  }

  handleLevelComplete() {
    this.state = GameState.LEVEL_COMPLETE;
    this.hud.hide();
    
    const timeSurvivedStr = `${Math.floor(this.difficultySystem.elapsedMinutes)}m ${Math.floor((this.difficultySystem.elapsedMinutes * 60) % 60)}s`;
    
    // Unlock next level if applicable
    this.globalState.unlockNextLevel();
    
    // Bank gold (e.g., small bonus for completion + what was collected)
    const earnedGold = 100 + Math.floor(this.kills / 10); 
    this.globalState.addGold(earnedGold);
    
    this.levelCompleteUI.show(
      {
        timeSurvived: timeSurvivedStr,
        kills: this.kills,
        goldEarned: earnedGold
      },
      () => {
        this.showLevelSelect();
      }
    );
  }
}
