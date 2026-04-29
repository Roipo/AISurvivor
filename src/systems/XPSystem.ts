import { Engine } from '../Engine';
import { EntityType } from '../ecs/ComponentStorage';

export class XPSystem {
  public playerXP = 0;
  public playerLevel = 1;
  public xpToNextLevel = 100;
  public onLevelUp: (() => void) | null = null;

  update(engine: Engine, dt: number) {
    const { components, em, player } = engine;
    if (player === -1) return;

    const px = components.x[player];
    const py = components.y[player];
    const pickupRadius = 100;
    const collectionRadius = 20;
    const magnetismSpeed = 8;

    for (let i = 0; i < em.count; i++) {
      if (components.type[i] === EntityType.XP) {
        const dx = px - components.x[i];
        const dy = py - components.y[i];
        const distSq = dx * dx + dy * dy;

        if (distSq < pickupRadius * pickupRadius) {
          // Magnetism
          const dist = Math.sqrt(distSq);
          if (dist > collectionRadius) {
            components.vx[i] = (dx / dist) * magnetismSpeed;
            components.vy[i] = (dy / dist) * magnetismSpeed;
          } else {
            // Collection
            this.playerXP += components.xpValue[i];
            components.type[i] = EntityType.NONE;
            
            const sprite = engine.renderSystem.getSprite(i);
            if (sprite) {
              sprite.visible = false;
            }

            if (this.playerXP >= this.xpToNextLevel) {
              this.levelUp();
            }
          }
        } else {
          // Slow down if out of range
          components.vx[i] *= 0.9;
          components.vy[i] *= 0.9;
        }
      }
    }
  }

  private levelUp() {
    this.playerLevel++;
    this.playerXP -= this.xpToNextLevel;
    this.xpToNextLevel = Math.floor(this.xpToNextLevel * 1.2);
    console.log(`Level Up! Current Level: ${this.playerLevel}`);
    if (this.onLevelUp) {
      this.onLevelUp();
    }
  }
}
