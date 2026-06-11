import * as PIXI from 'pixi.js';
import { Engine } from '../Engine';
import { EntityType } from '../ecs/ComponentStorage';
import { REGISTRY, ENEMY_INDEX_MAP, ENEMY_SUBTYPE } from '../data/Registry';

// Boss state thresholds (in ticks accumulated in components.timer)
const BOSS_CHASE_END    = 240; // 0–240: normal slow chase
const BOSS_TELEGRAPH_END= 270; // 240–270: stop + pulse scale
const BOSS_DASH_END     = 330; // 270–330: locked straight-line dash

// Ranged enemy constants
const RANGED_PREFERRED_DIST = 180; // ideal distance in px
const RANGED_MIN_DIST       = 130; // flee if closer than this
const RANGED_SHOOT_INTERVAL = 90;  // ticks between shots

export function AISystem(engine: Engine, dt: number) {
  const { components, em } = engine;
  const player = engine.player;
  if (player === -1) return;

  const px = components.x[player];
  const py = components.y[player];

  for (let i = 0; i < em.count; i++) {
    if (components.type[i] !== EntityType.ENEMY) continue;

    const subType   = components.subType[i];
    const archetypeId = ENEMY_INDEX_MAP[subType];
    const archetype = archetypeId ? REGISTRY.enemies[archetypeId] : null;
    if (!archetype) continue;

    // Effective speed = base archetype speed × per-entity difficulty multiplier
    const spd = archetype.speed * (components.speedMult[i] || 1);

    const dx  = px - components.x[i];
    const dy  = py - components.y[i];
    const len = Math.sqrt(dx * dx + dy * dy) || 1;

    // ─── RANGED: maintain distance, periodically shoot ───────────────────────
    if (subType === ENEMY_SUBTYPE.RANGED) {
      if (len < RANGED_MIN_DIST) {
        components.vx[i] = -(dx / len) * spd;
        components.vy[i] = -(dy / len) * spd;
      } else if (len > RANGED_PREFERRED_DIST) {
        components.vx[i] = (dx / len) * spd;
        components.vy[i] = (dy / len) * spd;
      } else {
        components.vx[i] =  (dy / len) * spd * 0.6;
        components.vy[i] = -(dx / len) * spd * 0.6;
      }

      // Shoot cooldown stored in timer
      components.timer[i] += dt;
      if (components.timer[i] >= RANGED_SHOOT_INTERVAL) {
        components.timer[i] = 0;
        spawnRangedBullet(engine, i, dx / len, dy / len);
      }
      continue;
    }

    // ─── BOSS: 3-phase state machine ─────────────────────────────────────────
    if (subType === ENEMY_SUBTYPE.BOSS) {
      components.timer[i] += dt;
      const t = components.timer[i];

      if (t < BOSS_CHASE_END) {
        // Phase 1 – slow chase
        components.vx[i] = (dx / len) * spd;
        components.vy[i] = (dy / len) * spd;
        // Restore normal scale if we just looped back
        const sp = engine.renderSystem.getSprite(i);
        if (sp) { sp.scale.set(1.0); }
      } else if (t < BOSS_TELEGRAPH_END) {
        // Phase 2 – stop and pulse (scale toward 1.5)
        components.vx[i] = 0;
        components.vy[i] = 0;
        const progress = (t - BOSS_CHASE_END) / (BOSS_TELEGRAPH_END - BOSS_CHASE_END);
        const sc = 1.0 + progress * 0.5;
        const sp = engine.renderSystem.getSprite(i);
        if (sp) { sp.scale.set(sc); }
      } else if (t < BOSS_DASH_END) {
        // Phase 3 – lock in dash direction and charge at high speed
        if (Math.round(t - dt) < BOSS_TELEGRAPH_END) {
          // First tick of dash: lock direction
          components.vx[i] = (dx / len) * 8.0;
          components.vy[i] = (dy / len) * 8.0;
        }
        const sp = engine.renderSystem.getSprite(i);
        if (sp) { sp.scale.set(1.5); }
      } else {
        // Reset cycle
        components.timer[i] = 0;
        const sp = engine.renderSystem.getSprite(i);
        if (sp) { sp.scale.set(1.0); }
      }
      continue;
    }

    // ─── Default: direct chase (BASIC, FAST, TANK, SWARM, SPLITTER, MINI) ───
    components.vx[i] = (dx / len) * spd;
    components.vy[i] = (dy / len) * spd;
  }
}

function spawnRangedBullet(engine: Engine, enemyIndex: number, dirX: number, dirY: number) {
  const { components, em } = engine;
  try {
    const bullet = em.createEntity();
    components.type[bullet]    = EntityType.PROJECTILE;
    components.subType[bullet] = 10; // RANGED_BULLET
    components.parent[bullet]  = enemyIndex;
    components.x[bullet]       = components.x[enemyIndex];
    components.y[bullet]       = components.y[enemyIndex];
    components.vx[bullet]      = dirX * 5;
    components.vy[bullet]      = dirY * 5;
    components.radius[bullet]  = 5;
    components.damage[bullet]  = 8;
    components.health[bullet]  = 1;

    const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
    sprite.width  = 10;
    sprite.height = 10;
    sprite.anchor.set(0.5);
    sprite.tint = 0xff2244; // red energy ball
    engine.app.stage.addChild(sprite);
    engine.renderSystem.setSprite(bullet, sprite);
  } catch (e) {
    console.warn('Could not spawn ranged bullet:', e);
  }
}
