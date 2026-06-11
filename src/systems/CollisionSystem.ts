import * as PIXI from 'pixi.js';
import { Engine } from '../Engine';
import { EntityType } from '../ecs/ComponentStorage';
import { ENEMY_SUBTYPE } from '../data/Registry';

function spawnXPGem(engine: Engine, x: number, y: number, xpValue: number, goldValue: number) {
  const { components, em } = engine;
  try {
    const xpGem = em.createEntity();
    components.type[xpGem] = EntityType.XP;
    components.x[xpGem] = x;
    components.y[xpGem] = y;
    components.xpValue[xpGem] = xpValue;
    components.goldValue[xpGem] = goldValue;

    const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
    sprite.width = 6;
    sprite.height = 6;
    sprite.anchor.set(0.5);
    sprite.tint = 0x00ffff; // Cyan for XP
    engine.app.stage.addChild(sprite);
    engine.renderSystem.setSprite(xpGem, sprite);
  } catch (e) {
    console.warn("Could not spawn XP gem", e);
  }
}

function killEnemy(engine: Engine, enemyIndex: number) {
  engine.kills++;
  const { components } = engine;
  const subType = components.subType[enemyIndex];
  const ex = components.x[enemyIndex];
  const ey = components.y[enemyIndex];

  components.type[enemyIndex] = EntityType.NONE;
  const enemySprite = engine.renderSystem.getSprite(enemyIndex);
  if (enemySprite) {
    enemySprite.visible = false;
  }
  spawnXPGem(engine, ex, ey, components.xpValue[enemyIndex], components.goldValue[enemyIndex]);

  // SPLITTER on-death: spawn two Mini-Splitters
  if (subType === ENEMY_SUBTYPE.SPLITTER) {
    const offsets = [[-14, 0], [14, 0]];
    for (const [ox, oy] of offsets) {
      engine.spawnSystem.spawnEnemyAt(engine, ENEMY_SUBTYPE.MINI_SPLITTER, ex + ox, ey + oy);
    }
  }
}

function detonateMine(engine: Engine, mineIndex: number) {
  const { components, em } = engine;
  const blastRadius = components.timer[mineIndex];
  const mx = components.x[mineIndex];
  const my = components.y[mineIndex];

  // Loop over all enemies and apply damage
  for (let k = 0; k < em.count; k++) {
    if (components.type[k] === EntityType.ENEMY) {
      const dx = components.x[k] - mx;
      const dy = components.y[k] - my;
      const distSq = dx * dx + dy * dy;
      const hitRadius = blastRadius + components.radius[k];
      if (distSq <= hitRadius * hitRadius) {
        components.health[k] -= components.damage[mineIndex];
        if (components.health[k] <= 0) {
          killEnemy(engine, k);
        }
      }
    }
  }

  // Spawn visual explosion
  try {
    const explosion = em.createEntity();
    components.type[explosion] = EntityType.PROJECTILE;
    components.subType[explosion] = 2; // AOE_STRIKE visual explosion
    components.parent[explosion] = components.parent[mineIndex];
    components.x[explosion] = mx;
    components.y[explosion] = my;
    components.vx[explosion] = 0;
    components.vy[explosion] = 0;
    components.health[explosion] = 1;
    components.radius[explosion] = blastRadius;
    components.timer[explosion] = 15;

    const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
    sprite.width = blastRadius * 2;
    sprite.height = blastRadius * 2;
    sprite.anchor.set(0.5);
    sprite.tint = 0xff0055; // Pink/red mine explosion
    sprite.alpha = 0.8;
    engine.app.stage.addChild(sprite);
    engine.renderSystem.setSprite(explosion, sprite);
  } catch (e) {
    console.warn("Could not spawn mine visual explosion", e);
  }

  // Deactivate mine
  components.type[mineIndex] = EntityType.NONE;
  const mineSprite = engine.renderSystem.getSprite(mineIndex);
  if (mineSprite) {
    mineSprite.visible = false;
  }
}

export function CollisionSystem(engine: Engine, dt: number) {
  const { components, em } = engine;

  for (let i = 0; i < em.count; i++) {
    if (components.type[i] === EntityType.NONE) continue;

    // Projectile vs Enemy
    if (components.type[i] === EntityType.PROJECTILE) {
      if (components.subType[i] === 2 || components.subType[i] === 8) continue; // Skip visual explosions and sentry turrets

      // RANGED_BULLET (subType 10): hits player, not enemies
      if (components.subType[i] === 10) {
        if (engine.player !== -1) {
          const rI     = components.radius[i];
          const rPlayer= components.radius[engine.player];
          const dx = components.x[i] - components.x[engine.player];
          const dy = components.y[i] - components.y[engine.player];
          const distSq = dx * dx + dy * dy;
          const minDist = rI + rPlayer;
          if (distSq < minDist * minDist) {
            components.health[engine.player] -= components.damage[i];
            components.type[i] = EntityType.NONE;
            const bSprite = engine.renderSystem.getSprite(i);
            if (bSprite) bSprite.visible = false;
            if (components.health[engine.player] <= 0) {
              console.log("Player DIED");
            }
          }
        }
        continue;
      }

      if (components.subType[i] === 6) {
        // Laser continuous segment ticking damage
        const angle = components.vx[i];
        const length = components.vy[i];
        const dxLaser = Math.cos(angle) * length;
        const dyLaser = Math.sin(angle) * length;
        const radius = components.radius[i];

        for (let j = 0; j < em.count; j++) {
          if (components.type[j] === EntityType.ENEMY) {
            const ex = components.x[j] - components.x[i];
            const ey = components.y[j] - components.y[i];
            const lenSq = dxLaser * dxLaser + dyLaser * dyLaser;
            let t = 0;
            if (lenSq > 0) {
              t = Math.max(0, Math.min(1, (ex * dxLaser + ey * dyLaser) / lenSq));
            }

            const cx = components.x[i] + t * dxLaser;
            const cy = components.y[i] + t * dyLaser;
            const dcx = components.x[j] - cx;
            const dcy = components.y[j] - cy;
            const distSq = dcx * dcx + dcy * dcy;
            const hitRadius = radius + components.radius[j];

            if (distSq < hitRadius * hitRadius) {
              components.health[j] -= components.damage[i] * dt;
              if (components.health[j] <= 0) {
                killEnemy(engine, j);
              }
            }
          }
        }
        continue;
      }

      const rI = components.radius[i];
      for (let j = 0; j < em.count; j++) {
        if (components.type[j] === EntityType.ENEMY) {
          const rJ = components.radius[j];
          const dx = components.x[i] - components.x[j];
          const dy = components.y[i] - components.y[j];
          const distSq = dx * dx + dy * dy;
          const minDist = rI + rJ;
          if (distSq < minDist * minDist) {
            if (components.subType[i] === 5) {
              // Proximity mine: detonate and break enemy loop
              detonateMine(engine, i);
              break;
            }

            // Standard collision damage
            components.health[j] -= components.damage[i];
            if (components.health[j] <= 0) {
              killEnemy(engine, j);
            }

            // Check if standard pierce projectile (0 = WAND, 3 = DIRECTIONAL_SPREAD, 9 = SENTRY_BULLET)
            const subType = components.subType[i];
            if (subType === 0 || subType === 3 || subType === 9) {
              components.health[i] -= 1;
              if (components.health[i] <= 0) {
                components.type[i] = EntityType.NONE;
                const projSprite = engine.renderSystem.getSprite(i);
                if (projSprite) {
                  projSprite.visible = false;
                }
                break; // Break the enemy loop for this projectile
              }
            }
          }
        }
      }
    }

    // Enemy vs Player
    if (components.type[i] === EntityType.ENEMY && engine.player !== -1) {
      const rI = components.radius[i];
      const rPlayer = components.radius[engine.player];
      const dx = components.x[i] - components.x[engine.player];
      const dy = components.y[i] - components.y[engine.player];
      const distSq = dx * dx + dy * dy;
      const minDist = rI + rPlayer;
      if (distSq < minDist * minDist) {
        components.health[engine.player] -= 0.1 * dt; // Continuous damage
        if (components.health[engine.player] <= 0) {
            console.log("Player DIED");
        }
      }
    }
  }
}
