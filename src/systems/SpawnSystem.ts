import * as PIXI from 'pixi.js';
import { Engine } from '../Engine';
import { EntityType } from '../ecs/ComponentStorage';

export class SpawnSystem {
  private timer = 0;
  private interval = 60; // Every 60 frames (approx 1s at 60fps)

  update(engine: Engine, dt: number) {
    this.timer += dt;
    if (this.timer >= this.interval) {
      this.timer = 0;
      this.spawnEnemy(engine);
    }
  }

  private spawnEnemy(engine: Engine) {
    try {
      const entity = engine.em.createEntity();
      
      // Spawn outside the screen relative to player
      const angle = Math.random() * Math.PI * 2;
      const dist = 600; 
      
      engine.components.x[entity] = engine.components.x[engine.player] + Math.cos(angle) * dist;
      engine.components.y[entity] = engine.components.y[engine.player] + Math.sin(angle) * dist;
      engine.components.health[entity] = 10;
      engine.components.type[entity] = EntityType.ENEMY;

      const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
      sprite.width = 24;
      sprite.height = 24;
      sprite.anchor.set(0.5);
      sprite.tint = 0xff0000; // Red for enemies
      engine.app.stage.addChild(sprite);
      engine.renderSystem.setSprite(entity, sprite);
    } catch (e) {
      console.warn('Could not spawn enemy:', e);
    }
  }
}
