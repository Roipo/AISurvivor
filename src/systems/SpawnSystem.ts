import * as PIXI from 'pixi.js';
import { Engine } from '../Engine';
import { EntityType } from '../ecs/ComponentStorage';
import { REGISTRY, ENEMY_SUBTYPE } from '../data/Registry';

export class SpawnSystem {
  // Track timers for procedural spawns (indexed by their position in the array)
  private proceduralTimers: number[] = [];
  // Track which scripted spawns have already been triggered
  private triggeredScriptedSpawns: Set<number> = new Set();

  update(engine: Engine, dt: number) {
    const diff = engine.difficultySystem;
    const minutes = diff.elapsedMinutes;
    const currentLevel = REGISTRY.levels[engine.currentLevelId];

    if (!currentLevel) return;

    // 1. Evaluate Procedural Spawns
    const pSpawns = currentLevel.proceduralSpawns;
    // Ensure our timer array is the right size
    while (this.proceduralTimers.length < pSpawns.length) {
      this.proceduralTimers.push(0);
    }

    for (let i = 0; i < pSpawns.length; i++) {
      const pSpawn = pSpawns[i];
      
      // Check if this procedural spawn is active in the current time window
      if (minutes >= pSpawn.startTimeMinute && 
          (pSpawn.endTimeMinute === undefined || minutes <= pSpawn.endTimeMinute)) {
        
        this.proceduralTimers[i] += dt;
        
        if (this.proceduralTimers[i] >= pSpawn.intervalSeconds * 60) {
          this.proceduralTimers[i] = 0; // reset timer
          
          // Calculate how many to spawn based on formula
          const minutesActive = minutes - pSpawn.startTimeMinute;
          const count = Math.floor(pSpawn.baseCount + (minutesActive * pSpawn.countIncreasePerMinute));
          
          this.spawnCluster(engine, pSpawn.enemyType, count);
        }
      }
    }

    // 2. Evaluate Scripted Spawns
    const sSpawns = currentLevel.scriptedSpawns;
    for (let i = 0; i < sSpawns.length; i++) {
      const sSpawn = sSpawns[i];
      if (!this.triggeredScriptedSpawns.has(i) && minutes >= sSpawn.minute) {
        this.triggeredScriptedSpawns.add(i);
        this.spawnCluster(engine, sSpawn.enemyType, sSpawn.count);
      }
    }
  }

  private spawnCluster(engine: Engine, subType: number, count: number) {
    if (count <= 0) return;
    
    // For single enemies, just spawn at a random angle.
    // For multiple, spawn them in a loose cluster.
    const baseAngle = Math.random() * Math.PI * 2;
    const dist = REGISTRY.difficulty.spawnDistance;
    const cx = engine.components.x[engine.player] + Math.cos(baseAngle) * dist;
    const cy = engine.components.y[engine.player] + Math.sin(baseAngle) * dist;

    for (let k = 0; k < count; k++) {
      // Add slight random offset if there's more than one
      const offsetX = count > 1 ? (Math.random() - 0.5) * 60 : 0;
      const offsetY = count > 1 ? (Math.random() - 0.5) * 60 : 0;
      this.spawnEnemyAt(engine, subType, cx + offsetX, cy + offsetY);
    }
  }

  spawnSingleEnemy(engine: Engine, subType: number, angle?: number) {
    const a = angle ?? Math.random() * Math.PI * 2;
    const dist = REGISTRY.difficulty.spawnDistance;
    const x = engine.components.x[engine.player] + Math.cos(a) * dist;
    const y = engine.components.y[engine.player] + Math.sin(a) * dist;
    this.spawnEnemyAt(engine, subType, x, y);
  }

  spawnEnemyAt(engine: Engine, subType: number, x: number, y: number) {
    const enemyKeys = Object.keys(REGISTRY.enemies);
    const id = enemyKeys[subType];
    if (!id) return;
    const archetype = REGISTRY.enemies[id];
    if (!archetype) return;

    const statMult = engine.difficultySystem.statMultiplier;

    try {
      const entity = engine.em.createEntity();
      engine.components.x[entity]         = x;
      engine.components.y[entity]         = y;
      engine.components.type[entity]      = EntityType.ENEMY;
      engine.components.subType[entity]   = subType;
      engine.components.health[entity]    = archetype.health * statMult;
      engine.components.maxHealth[entity] = archetype.health * statMult;
      engine.components.radius[entity]    = archetype.radius;
      engine.components.xpValue[entity]   = archetype.xpValue;
      engine.components.goldValue[entity] = archetype.goldValue;
      engine.components.timer[entity]     = 0;
      engine.components.speedMult[entity] = statMult; // read by AISystem

      const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
      sprite.width  = archetype.radius * 2;
      sprite.height = archetype.radius * 2;
      sprite.anchor.set(0.5);
      sprite.tint = archetype.color;
      engine.app.stage.addChild(sprite);
      engine.renderSystem.setSprite(entity, sprite);
    } catch (e) {
      console.warn('Could not spawn enemy:', e);
    }
  }

  reset() {
    this.proceduralTimers = [];
    this.triggeredScriptedSpawns.clear();
  }
}
