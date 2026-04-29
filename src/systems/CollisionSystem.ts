import { Engine } from '../Engine';
import { EntityType } from '../ecs/ComponentStorage';

export function CollisionSystem(engine: Engine, dt: number) {
  const { components, em } = engine;
  const projectileRadius = 8;
  const enemyRadius = 12;
  const playerRadius = 16;

  for (let i = 0; i < em.count; i++) {
    if (components.type[i] === EntityType.NONE) continue;

    // Projectile vs Enemy
    if (components.type[i] === EntityType.PROJECTILE) {
      for (let j = 0; j < em.count; j++) {
        if (components.type[j] === EntityType.ENEMY) {
          const dx = components.x[i] - components.x[j];
          const dy = components.y[i] - components.y[j];
          const distSq = dx * dx + dy * dy;
          const minDist = projectileRadius + enemyRadius;
          if (distSq < minDist * minDist) {
            components.health[j] -= 10;
            components.type[i] = EntityType.NONE; // Deactivate projectile
            
            // Cleanup projectile sprite
            const projSprite = engine.renderSystem.getSprite(i);
            if (projSprite) {
                projSprite.visible = false;
            }

            if (components.health[j] <= 0) {
              components.type[j] = EntityType.NONE; // Kill enemy
              const enemySprite = engine.renderSystem.getSprite(j);
              if (enemySprite) {
                  enemySprite.visible = false;
              }
            }
            break;
          }
        }
      }
    }

    // Enemy vs Player
    if (components.type[i] === EntityType.ENEMY && engine.player !== -1) {
      const dx = components.x[i] - components.x[engine.player];
      const dy = components.y[i] - components.y[engine.player];
      const distSq = dx * dx + dy * dy;
      const minDist = enemyRadius + playerRadius;
      if (distSq < minDist * minDist) {
        components.health[engine.player] -= 0.1 * dt; // Continuous damage
        if (components.health[engine.player] <= 0) {
            console.log("Player DIED");
            // Basic game over could be handled here
        }
      }
    }
  }
}
