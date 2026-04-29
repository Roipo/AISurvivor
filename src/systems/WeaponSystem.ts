import * as PIXI from 'pixi.js';
import { Engine } from '../Engine';
import { EntityType } from '../ecs/ComponentStorage';

export class WeaponSystem {
  private timer = 0;
  private interval = 60; // Every 60 frames
  private projectileSpeed = 10;

  update(engine: Engine, dt: number) {
    this.timer += dt;
    if (this.timer >= this.interval) {
      this.timer = 0;
      this.fire(engine);
    }
  }

  private fire(engine: Engine) {
    const { components, em, player } = engine;
    if (player === -1) return;

    const px = components.x[player];
    const py = components.y[player];

    // Find nearest enemy
    let nearestEnemy = -1;
    let minDist = Infinity;

    for (let i = 0; i < em.count; i++) {
      if (components.type[i] === EntityType.ENEMY) {
        const dx = components.x[i] - px;
        const dy = components.y[i] - py;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist) {
          minDist = distSq;
          nearestEnemy = i;
        }
      }
    }

    if (nearestEnemy !== -1) {
      const dx = components.x[nearestEnemy] - px;
      const dy = components.y[nearestEnemy] - py;
      const dist = Math.sqrt(dx * dx + dy * dy);

      try {
        const projectile = em.createEntity();
        components.type[projectile] = EntityType.PROJECTILE;
        components.x[projectile] = px;
        components.y[projectile] = py;
        components.vx[projectile] = (dx / dist) * this.projectileSpeed;
        components.vy[projectile] = (dy / dist) * this.projectileSpeed;
        components.health[projectile] = 1; 

        const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
        sprite.width = 8;
        sprite.height = 8;
        sprite.anchor.set(0.5);
        sprite.tint = 0xffff00; // Yellow for projectiles
        engine.app.stage.addChild(sprite);
        engine.renderSystem.setSprite(projectile, sprite);
      } catch (e) {
        console.warn('Could not spawn projectile:', e);
      }
    }
  }
}
