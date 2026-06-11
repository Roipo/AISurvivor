import * as PIXI from 'pixi.js';
import { Engine } from '../Engine';
import { EntityType } from '../ecs/ComponentStorage';
import { REGISTRY, WEAPON_INDEX_MAP } from '../data/Registry';

export class WeaponSystem {
  update(engine: Engine, dt: number) {
    const { components, em, player } = engine;
    if (player === -1) return;

    for (let i = 0; i < em.count; i++) {
      if (components.type[i] === EntityType.WEAPON) {
        const parentId = components.parent[i];
        if (parentId === -1 || components.type[parentId] === EntityType.NONE) continue;

        // Progress weapon cooldown timer
        components.timer[i] += dt;

        // Resolve weapon archetype
        const subTypeIndex = components.subType[i];
        const weaponId = WEAPON_INDEX_MAP[subTypeIndex];
        if (!weaponId) continue;

        const archetype = REGISTRY.weapons[weaponId];
        if (!archetype) continue;

        const weaponLevel = components.level[i];

        // Calculate procedural scaled interval
        const intervalScaleMultiplier = 1 + archetype.intervalScale * (weaponLevel - 1);
        const actualInterval = Math.max(10, archetype.interval * intervalScaleMultiplier);

        if (components.timer[i] >= actualInterval) {
          components.timer[i] = 0;
          this.fireWeapon(engine, i, parentId, weaponId, archetype, weaponLevel);
        }
      }
    }

    // Tick active Defense Sentries (type === PROJECTILE && subType === 8)
    for (let i = 0; i < em.count; i++) {
      if (components.type[i] === EntityType.PROJECTILE && components.subType[i] === 8) {
        // Tick sentry lifetime
        components.timer[i] -= dt;
        if (components.timer[i] <= 0) {
          components.type[i] = EntityType.NONE;
          const sprite = engine.renderSystem.getSprite(i);
          if (sprite) {
            sprite.visible = false;
          }
          continue;
        }

        // Tick firing cooldown stored in health component
        components.health[i] -= dt;
        if (components.health[i] <= 0) {
          components.health[i] = 25; // Reset shot interval

          // Find nearest enemy from sentry's position
          let nearestEnemy = -1;
          let minDist = Infinity;
          const sx = components.x[i];
          const sy = components.y[i];

          for (let j = 0; j < em.count; j++) {
            if (components.type[j] === EntityType.ENEMY) {
              const dx = components.x[j] - sx;
              const dy = components.y[j] - sy;
              const distSq = dx * dx + dy * dy;
              if (distSq < minDist) {
                minDist = distSq;
                nearestEnemy = j;
              }
            }
          }

          if (nearestEnemy !== -1) {
            const dx = components.x[nearestEnemy] - sx;
            const dy = components.y[nearestEnemy] - sy;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Sentry fires golden bullets
            try {
              const bullet = em.createEntity();
              components.type[bullet] = EntityType.PROJECTILE;
              components.subType[bullet] = 9; // SENTRY_BULLET (subtype 9)
              components.parent[bullet] = i; // Sentry is parent
              components.x[bullet] = sx;
              components.y[bullet] = sy;
              
              const speed = 7;
              components.vx[bullet] = (dx / dist) * speed;
              components.vy[bullet] = (dy / dist) * speed;
              components.health[bullet] = 1 + Math.floor((components.level[i] - 1) / 3);
              components.radius[bullet] = 4;
              components.damage[bullet] = components.damage[i]; // Deal Sentry's scaled damage

              const bSprite = new PIXI.Sprite(PIXI.Texture.WHITE);
              bSprite.width = 8;
              bSprite.height = 8;
              bSprite.anchor.set(0.5);
              bSprite.tint = 0xffb800; // Gold bullet
              engine.app.stage.addChild(bSprite);
              engine.renderSystem.setSprite(bullet, bSprite);
            } catch (e) {
              console.warn('Sentry failed to shoot:', e);
            }
          }
        }
      }
    }
  }

  private fireWeapon(
    engine: Engine,
    weaponEntity: number,
    playerEntity: number,
    weaponId: string,
    archetype: any,
    level: number
  ) {
    const { components, em } = engine;
    const px = components.x[playerEntity];
    const py = components.y[playerEntity];

    // Procedural weapon scaling formulas
    const scaledDamage = archetype.damage * (1 + archetype.damageScale * (level - 1));
    const scaledRadius = archetype.radius * (1 + archetype.radiusScale * (level - 1));
    const scaledSpeed = archetype.projectileSpeed * (1 + archetype.speedScale * (level - 1));

    switch (archetype.behavior) {
      case 'WAND': {
        // Target nearest enemy
        let nearestEnemy = -1;
        let minDist = Infinity;

        for (let j = 0; j < em.count; j++) {
          if (components.type[j] === EntityType.ENEMY) {
            const dx = components.x[j] - px;
            const dy = components.y[j] - py;
            const distSq = dx * dx + dy * dy;
            if (distSq < minDist) {
              minDist = distSq;
              nearestEnemy = j;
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
            components.subType[projectile] = 0; // WAND subType index
            components.parent[projectile] = playerEntity;
            components.x[projectile] = px;
            components.y[projectile] = py;
            components.vx[projectile] = (dx / dist) * scaledSpeed;
            components.vy[projectile] = (dy / dist) * scaledSpeed;
            components.health[projectile] = 1 + Math.floor((level - 1) / 3);
            components.radius[projectile] = scaledRadius;
            components.damage[projectile] = scaledDamage;

            const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
            sprite.width = scaledRadius * 2;
            sprite.height = scaledRadius * 2;
            sprite.anchor.set(0.5);
            sprite.tint = archetype.color;
            engine.app.stage.addChild(sprite);
            engine.renderSystem.setSprite(projectile, sprite);
          } catch (e) {
            console.warn('Could not spawn WAND projectile:', e);
          }
        }
        break;
      }

      case 'DIRECTIONAL_SPREAD': {
        // Determine player facing direction using their current velocity
        let pvx = components.vx[playerEntity];
        let pvy = components.vy[playerEntity];
        
        // If player is stationary, default to facing right
        if (pvx === 0 && pvy === 0) {
          pvx = 1;
          pvy = 0;
        } else {
          // Normalize direction
          const len = Math.sqrt(pvx * pvx + pvy * pvy);
          pvx /= len;
          pvy /= len;
        }

        const baseAngle = Math.atan2(pvy, pvx);
        
        // Number of projectiles scales with level: 1 + Math.floor((level - 1) / 2)
        const projCount = 1 + Math.floor((level - 1) / 2);
        const spreadAngle = Math.PI / 8; // Angle step (22.5 degrees)

        for (let idx = 0; idx < projCount; idx++) {
          // Centered spread calculation
          const offset = idx - (projCount - 1) / 2;
          const angle = baseAngle + offset * spreadAngle;

          try {
            const projectile = em.createEntity();
            components.type[projectile] = EntityType.PROJECTILE;
            components.subType[projectile] = 3; // DIRECTIONAL_SPREAD subType index
            components.parent[projectile] = playerEntity;
            components.x[projectile] = px;
            components.y[projectile] = py;
            components.vx[projectile] = Math.cos(angle) * scaledSpeed;
            components.vy[projectile] = Math.sin(angle) * scaledSpeed;
            components.health[projectile] = 1 + Math.floor((level - 1) / 3);
            components.radius[projectile] = scaledRadius;
            components.damage[projectile] = scaledDamage;

            const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
            sprite.width = scaledRadius * 2;
            sprite.height = scaledRadius * 2;
            sprite.anchor.set(0.5);
            sprite.tint = archetype.color;
            engine.app.stage.addChild(sprite);
            engine.renderSystem.setSprite(projectile, sprite);
          } catch (e) {
            console.warn('Could not spawn DIRECTIONAL_SPREAD projectile:', e);
          }
        }
        break;
      }

      case 'AOE_STRIKE': {
        // Strike count increases with level: 1 + Math.floor((level - 1) / 2)
        const strikeCount = 1 + Math.floor((level - 1) / 2);
        
        // Find all active enemies to target
        const activeEnemies: number[] = [];
        for (let j = 0; j < em.count; j++) {
          if (components.type[j] === EntityType.ENEMY) {
            activeEnemies.push(j);
          }
        }

        for (let idx = 0; idx < strikeCount; idx++) {
          let strikeX = px;
          let strikeY = py;

          if (activeEnemies.length > 0) {
            // Pick a random enemy
            const targetEnemy = activeEnemies[Math.floor(Math.random() * activeEnemies.length)];
            strikeX = components.x[targetEnemy];
            strikeY = components.y[targetEnemy];
          } else {
            // Strike randomly near the player if no enemies exist
            const randomAngle = Math.random() * Math.PI * 2;
            const randomDist = Math.random() * 200 + 50;
            strikeX = px + Math.cos(randomAngle) * randomDist;
            strikeY = py + Math.sin(randomAngle) * randomDist;
          }

          // 1. Instant Damage Phase: Iterate over all enemies and apply damage if inside the strike radius
          for (let j = 0; j < em.count; j++) {
            if (components.type[j] === EntityType.ENEMY) {
              const dx = components.x[j] - strikeX;
              const dy = components.y[j] - strikeY;
              const distSq = dx * dx + dy * dy;
              const hitRadius = scaledRadius + components.radius[j];
              
              if (distSq <= hitRadius * hitRadius) {
                components.health[j] -= scaledDamage;
                if (components.health[j] <= 0) {
                  engine.kills++;
                  // Clean up dead enemy in the same tick
                  components.type[j] = EntityType.NONE;
                  const enemySprite = engine.renderSystem.getSprite(j);
                  if (enemySprite) {
                    enemySprite.visible = false;
                  }

                  // Spawn XP Gem
                  try {
                    const xpGem = em.createEntity();
                    components.type[xpGem] = EntityType.XP;
                    components.x[xpGem] = components.x[j];
                    components.y[xpGem] = components.y[j];
                    components.xpValue[xpGem] = components.xpValue[j];
                    components.goldValue[xpGem] = components.goldValue[j];

                    const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
                    sprite.width = 6;
                    sprite.height = 6;
                    sprite.anchor.set(0.5);
                    sprite.tint = 0x00ffff; // XP Cyan
                    engine.app.stage.addChild(sprite);
                    engine.renderSystem.setSprite(xpGem, sprite);
                  } catch (e) {
                    console.warn('Could not spawn XP gem:', e);
                  }
                }
              }
            }
          }

          // 2. Visual Explosion Phase: Create a non-moving projectile entity that exists purely for the visual flash
          try {
            const explosion = em.createEntity();
            components.type[explosion] = EntityType.PROJECTILE;
            components.subType[explosion] = 2; // AOE_STRIKE subType index
            components.parent[explosion] = playerEntity;
            components.x[explosion] = strikeX;
            components.y[explosion] = strikeY;
            components.vx[explosion] = 0;
            components.vy[explosion] = 0;
            components.health[explosion] = 1;
            components.radius[explosion] = scaledRadius;
            components.timer[explosion] = 15; // exist for 15 frames/ticks (visual effect)

            const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
            sprite.width = scaledRadius * 2;
            sprite.height = scaledRadius * 2;
            sprite.anchor.set(0.5);
            sprite.tint = archetype.color;
            sprite.alpha = 0.8; // Semi-transparent flash
            engine.app.stage.addChild(sprite);
            engine.renderSystem.setSprite(explosion, sprite);
          } catch (e) {
            console.warn('Could not spawn AOE_STRIKE visual explosion:', e);
          }
        }
        break;
      }

      case 'ORBITAL': {
        // Clear all existing orbital shields owned by this parent
        for (let j = 0; j < em.count; j++) {
          if (components.type[j] === EntityType.PROJECTILE && components.subType[j] === 1 && components.parent[j] === playerEntity) {
            components.type[j] = EntityType.NONE;
            const shieldSprite = engine.renderSystem.getSprite(j);
            if (shieldSprite) {
              shieldSprite.visible = false;
            }
          }
        }

        // Spawn N shields: 2 + Math.floor((level - 1) / 2)
        const shieldCount = 2 + Math.floor((level - 1) / 2);
        const orbitRadius = 70 + level * 5;

        for (let idx = 0; idx < shieldCount; idx++) {
          const startingAngle = (Math.PI * 2 / shieldCount) * idx;

          try {
            const shield = em.createEntity();
            components.type[shield] = EntityType.PROJECTILE;
            components.subType[shield] = 1; // ORBITAL subType index
            components.parent[shield] = playerEntity;
            
            // Initial positioning relative to player
            components.x[shield] = px + Math.cos(startingAngle) * orbitRadius;
            components.y[shield] = py + Math.sin(startingAngle) * orbitRadius;
            
            // Use vx to store the current angle, and vy to store the orbit radius
            components.vx[shield] = startingAngle;
            components.vy[shield] = orbitRadius;
            
            components.health[shield] = 9999; // Orbitals don't dissolve on collision
            components.radius[shield] = scaledRadius;
            components.damage[shield] = scaledDamage;

            const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
            sprite.width = scaledRadius * 2;
            sprite.height = scaledRadius * 2;
            sprite.anchor.set(0.5);
            sprite.tint = archetype.color;
            engine.app.stage.addChild(sprite);
            engine.renderSystem.setSprite(shield, sprite);
          } catch (e) {
            console.warn('Could not spawn ORBITAL shield shield-projectile:', e);
          }
        }
        break;
      }

      case 'BOOMERANG': {
        let nearestEnemy = -1;
        let minDist = Infinity;
        for (let j = 0; j < em.count; j++) {
          if (components.type[j] === EntityType.ENEMY) {
            const dx = components.x[j] - px;
            const dy = components.y[j] - py;
            const distSq = dx * dx + dy * dy;
            if (distSq < minDist) {
              minDist = distSq;
              nearestEnemy = j;
            }
          }
        }
        let targetAngle = 0;
        if (nearestEnemy !== -1) {
          targetAngle = Math.atan2(components.y[nearestEnemy] - py, components.x[nearestEnemy] - px);
        } else {
          let pvx = components.vx[playerEntity];
          let pvy = components.vy[playerEntity];
          if (pvx !== 0 || pvy !== 0) {
            targetAngle = Math.atan2(pvy, pvx);
          }
        }

        try {
          const boomerang = em.createEntity();
          components.type[boomerang] = EntityType.PROJECTILE;
          components.subType[boomerang] = 4; // BOOMERANG
          components.parent[boomerang] = playerEntity;
          components.x[boomerang] = px;
          components.y[boomerang] = py;
          components.vx[boomerang] = Math.cos(targetAngle) * scaledSpeed;
          components.vy[boomerang] = Math.sin(targetAngle) * scaledSpeed;
          components.health[boomerang] = 9999; // infinite pierce, deactivated by return range check
          components.radius[boomerang] = scaledRadius;
          components.damage[boomerang] = scaledDamage;
          components.timer[boomerang] = 0; // Flight time

          const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
          sprite.width = scaledRadius * 2;
          sprite.height = scaledRadius * 2;
          sprite.anchor.set(0.5);
          sprite.tint = archetype.color;
          engine.app.stage.addChild(sprite);
          engine.renderSystem.setSprite(boomerang, sprite);
        } catch (e) {
          console.warn('Could not spawn BOOMERANG:', e);
        }
        break;
      }

      case 'MINE_LAYING': {
        let pvx = components.vx[playerEntity];
        let pvy = components.vy[playerEntity];
        let dx = -1;
        let dy = 0;
        if (pvx !== 0 || pvy !== 0) {
          const len = Math.sqrt(pvx * pvx + pvy * pvy);
          dx = -pvx / len;
          dy = -pvy / len;
        }

        const dropX = px + dx * 25;
        const dropY = py + dy * 25;

        try {
          const mine = em.createEntity();
          components.type[mine] = EntityType.PROJECTILE;
          components.subType[mine] = 5; // MINE_LAYING
          components.parent[mine] = playerEntity;
          components.x[mine] = dropX;
          components.y[mine] = dropY;
          components.vx[mine] = 0;
          components.vy[mine] = 0;
          components.health[mine] = 1; // Detonates once
          components.radius[mine] = scaledRadius; // Trigger radius
          components.damage[mine] = scaledDamage;
          components.timer[mine] = scaledRadius * 4.5; // Store blast radius in timer component

          const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
          sprite.width = scaledRadius * 2;
          sprite.height = scaledRadius * 2;
          sprite.anchor.set(0.5);
          sprite.tint = archetype.color;
          engine.app.stage.addChild(sprite);
          engine.renderSystem.setSprite(mine, sprite);
        } catch (e) {
          console.warn('Could not spawn Proximity Mine:', e);
        }
        break;
      }

      case 'LASER_BEAM': {
        let nearestEnemy = -1;
        let minDist = Infinity;
        for (let j = 0; j < em.count; j++) {
          if (components.type[j] === EntityType.ENEMY) {
            const dx = components.x[j] - px;
            const dy = components.y[j] - py;
            const distSq = dx * dx + dy * dy;
            if (distSq < minDist) {
              minDist = distSq;
              nearestEnemy = j;
            }
          }
        }

        let targetAngle = 0;
        let targetDist = 200; // default beam range
        if (nearestEnemy !== -1) {
          const dx = components.x[nearestEnemy] - px;
          const dy = components.y[nearestEnemy] - py;
          targetAngle = Math.atan2(dy, dx);
          targetDist = Math.sqrt(dx * dx + dy * dy);
        } else {
          let pvx = components.vx[playerEntity];
          let pvy = components.vy[playerEntity];
          if (pvx !== 0 || pvy !== 0) {
            targetAngle = Math.atan2(pvy, pvx);
          }
        }

        try {
          const laser = em.createEntity();
          components.type[laser] = EntityType.PROJECTILE;
          components.subType[laser] = 6; // LASER_BEAM
          components.parent[laser] = playerEntity;
          components.x[laser] = px;
          components.y[laser] = py;
          components.vx[laser] = targetAngle; // store angle in vx
          components.vy[laser] = targetDist; // store length/dist in vy
          components.radius[laser] = scaledRadius; // thickness
          components.damage[laser] = scaledDamage;
          components.timer[laser] = 15; // lifetime duration in frames/updates

          const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
          sprite.width = targetDist;
          sprite.height = scaledRadius * 2;
          sprite.anchor.set(0, 0.5); // anchor start of laser at player center
          sprite.rotation = targetAngle;
          sprite.tint = archetype.color;
          engine.app.stage.addChild(sprite);
          engine.renderSystem.setSprite(laser, sprite);
        } catch (e) {
          console.warn('Could not spawn LASER_BEAM:', e);
        }
        break;
      }

      case 'WHIRLWIND': {
        const count = 1 + Math.floor((level - 1) / 2);
        const startingAngleOffset = Math.random() * Math.PI * 2;

        for (let idx = 0; idx < count; idx++) {
          const startingAngle = startingAngleOffset + (Math.PI * 2 / count) * idx;
          const initialRadius = 15;

          try {
            const cyclone = em.createEntity();
            components.type[cyclone] = EntityType.PROJECTILE;
            components.subType[cyclone] = 7; // WHIRLWIND
            components.parent[cyclone] = playerEntity;
            components.x[cyclone] = px + Math.cos(startingAngle) * initialRadius;
            components.y[cyclone] = py + Math.sin(startingAngle) * initialRadius;
            components.vx[cyclone] = startingAngle; // spiral angle
            components.vy[cyclone] = initialRadius; // spiral current radius
            components.health[cyclone] = 9999; // infinite pierce
            components.radius[cyclone] = scaledRadius;
            components.damage[cyclone] = scaledDamage;
            components.timer[cyclone] = 90; // lifetime frames

            const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
            sprite.width = scaledRadius * 2;
            sprite.height = scaledRadius * 2;
            sprite.anchor.set(0.5);
            sprite.tint = archetype.color;
            engine.app.stage.addChild(sprite);
            engine.renderSystem.setSprite(cyclone, sprite);
          } catch (e) {
            console.warn('Could not spawn WHIRLWIND cyclone:', e);
          }
        }
        break;
      }

      case 'SENTRY_TURRET': {
        const offsetAngle = Math.random() * Math.PI * 2;
        const offsetDist = Math.random() * 45 + 25;
        const spawnX = px + Math.cos(offsetAngle) * offsetDist;
        const spawnY = py + Math.sin(offsetAngle) * offsetDist;

        try {
          const sentry = em.createEntity();
          components.type[sentry] = EntityType.PROJECTILE; // Sentry itself tracked as static projectile
          components.subType[sentry] = 8; // SENTRY_TURRET
          components.parent[sentry] = playerEntity;
          components.x[sentry] = spawnX;
          components.y[sentry] = spawnY;
          components.vx[sentry] = 0;
          components.vy[sentry] = 0;
          components.health[sentry] = 25; // reused as rapid-fire cooldown timer
          components.radius[sentry] = scaledRadius;
          components.damage[sentry] = scaledDamage; // Deals sentry-scaled damage per bullet
          components.timer[sentry] = 300; // 5 seconds duration at 60 FPS
          components.level[sentry] = level;

          const sprite = new PIXI.Sprite(PIXI.Texture.WHITE);
          sprite.width = scaledRadius * 2;
          sprite.height = scaledRadius * 2;
          sprite.anchor.set(0.5);
          sprite.tint = archetype.color;
          engine.app.stage.addChild(sprite);
          engine.renderSystem.setSprite(sentry, sprite);
        } catch (e) {
          console.warn('Could not spawn SENTRY_TURRET:', e);
        }
        break;
      }
    }
  }
}
