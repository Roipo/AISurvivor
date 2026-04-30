import * as PIXI from 'pixi.js';
import { Engine } from '../Engine';
import { EntityType } from '../ecs/ComponentStorage';
import { REGISTRY } from '../data/Registry';

export class SpawnSystem {
  private timer = 0;
  private interval = REGISTRY.spawning.interval;

  update(engine: Engine, dt: number) {
    this.timer += dt;
    if (this.timer >= this.interval) {
      this.timer = 0;
      this.spawnEnemy(engine);
    }
  }

  private spawnEnemy(engine: Engine) {
    const enemies = Object.values(REGISTRY.enemies);
    const subTypeIndex = Math.floor(Math.random() * enemies.length);
    const archetype = enemies[subTypeIndex];

    try {
      const entity = engine.em.createEntity();
      
      // Spawn outside the screen relative to player
      const angle = Math.random() * Math.PI * 2;
      const dist = REGISTRY.spawning.distance; 
      
      engine.components.x[entity] = engine.components.x[engine.player] + Math.cos(angle) * dist;
      engine.components.y[entity] = engine.components.y[engine.player] + Math.sin(angle) * dist;
      
      engine.components.type[entity] = EntityType.ENEMY;
      engine.components.subType[entity] = subTypeIndex;
      engine.components.health[entity] = archetype.health;
      engine.components.maxHealth[entity] = archetype.health;
      engine.components.radius[entity] = archetype.radius;
      engine.components.xpValue[entity] = archetype.xpValue;
      engine.components.goldValue[entity] = archetype.goldValue;

      const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
      sprite.width = archetype.radius * 2;
      sprite.height = archetype.radius * 2;
      sprite.anchor.set(0.5);
      sprite.tint = archetype.color;
      engine.app.stage.addChild(sprite);
      engine.renderSystem.setSprite(entity, sprite);
    } catch (e) {
      console.warn('Could not spawn enemy:', e);
    }
  }
}
