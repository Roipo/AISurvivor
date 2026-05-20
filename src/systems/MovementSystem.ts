import { ComponentStorage, EntityType } from '../ecs/ComponentStorage';

export function MovementSystem(components: ComponentStorage, dt: number, count: number) {
  for (let i = 0; i < count; i++) {
    const type = components.type[i];
    if (type === EntityType.NONE) continue;

    if (type === EntityType.PROJECTILE) {
      const subType = components.subType[i];

      if (subType === 1) {
        // ORBITAL: rotating shield
        const parentId = components.parent[i];
        if (parentId !== -1 && components.type[parentId] !== EntityType.NONE) {
          // Increment current angle stored in vx
          // Angular velocity is 0.05 per frame/tick
          components.vx[i] += 0.05 * dt;

          const angle = components.vx[i];
          const orbitRadius = components.vy[i]; // radius stored in vy

          components.x[i] = components.x[parentId] + Math.cos(angle) * orbitRadius;
          components.y[i] = components.y[parentId] + Math.sin(angle) * orbitRadius;
        } else {
          // Deactivate shield if parent is gone
          components.type[i] = EntityType.NONE;
        }
        continue;
      }

      if (subType === 2) {
        // AOE_STRIKE visual explosion
        components.timer[i] -= dt;
        if (components.timer[i] <= 0) {
          components.type[i] = EntityType.NONE;
        }
        // AoE strike visual explosions don't move
        continue;
      }

      if (subType === 4) {
        // BOOMERANG: flies outward, then returns to player
        components.timer[i] += dt;
        const parentId = components.parent[i];
        if (parentId !== -1 && components.type[parentId] !== EntityType.NONE) {
          const px = components.x[parentId];
          const py = components.y[parentId];
          const dx = px - components.x[i];
          const dy = py - components.y[i];
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;

          if (components.timer[i] >= 35) {
            if (dist < 15) {
              components.type[i] = EntityType.NONE;
              continue;
            }
            // Return steer: recalculate vx/vy to point back to the player
            const speed = Math.sqrt(components.vx[i] * components.vx[i] + components.vy[i] * components.vy[i]);
            components.vx[i] = (dx / dist) * speed;
            components.vy[i] = (dy / dist) * speed;
          }
        } else {
          components.type[i] = EntityType.NONE;
          continue;
        }

        // Apply movement
        components.x[i] += components.vx[i] * dt;
        components.y[i] += components.vy[i] * dt;
        continue;
      }

      if (subType === 5) {
        // MINE_LAYING: stationary, handled in CollisionSystem
        continue;
      }

      if (subType === 6) {
        // LASER_BEAM: tracking beam locked to player center
        components.timer[i] -= dt;
        if (components.timer[i] <= 0) {
          components.type[i] = EntityType.NONE;
          continue;
        }

        const parentId = components.parent[i];
        if (parentId !== -1 && components.type[parentId] !== EntityType.NONE) {
          // Lock laser start coordinates to parent player
          components.x[i] = components.x[parentId];
          components.y[i] = components.y[parentId];

          // Track nearest enemy to dynamically update vx (angle) and vy (distance)
          let nearestEnemy = -1;
          let minDist = Infinity;
          for (let j = 0; j < count; j++) {
            if (components.type[j] === EntityType.ENEMY) {
              const dx = components.x[j] - components.x[i];
              const dy = components.y[j] - components.y[i];
              const distSq = dx * dx + dy * dy;
              if (distSq < minDist) {
                minDist = distSq;
                nearestEnemy = j;
              }
            }
          }

          if (nearestEnemy !== -1) {
            const dx = components.x[nearestEnemy] - components.x[i];
            const dy = components.y[nearestEnemy] - components.y[i];
            components.vx[i] = Math.atan2(dy, dx);
            components.vy[i] = Math.sqrt(dx * dx + dy * dy);
          }
        } else {
          components.type[i] = EntityType.NONE;
        }
        continue;
      }

      if (subType === 7) {
        // WHIRLWIND: expanding spiral around player
        components.timer[i] -= dt;
        if (components.timer[i] <= 0) {
          components.type[i] = EntityType.NONE;
          continue;
        }

        const parentId = components.parent[i];
        if (parentId !== -1 && components.type[parentId] !== EntityType.NONE) {
          components.vx[i] += 0.08 * dt; // angular rotation (angle)
          components.vy[i] += 2.0 * dt;  // expanding radius

          const angle = components.vx[i];
          const radius = components.vy[i];

          components.x[i] = components.x[parentId] + Math.cos(angle) * radius;
          components.y[i] = components.y[parentId] + Math.sin(angle) * radius;
        } else {
          components.type[i] = EntityType.NONE;
        }
        continue;
      }

      if (subType === 8) {
        // SENTRY_TURRET: stationary, duration handled in WeaponSystem
        continue;
      }
    }

    // Standard linear movement for normal projectiles, enemies, and player
    components.x[i] += components.vx[i] * dt;
    components.y[i] += components.vy[i] * dt;
  }
}
