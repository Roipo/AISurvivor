import * as PIXI from 'pixi.js';
import { ComponentStorage, EntityType } from '../ecs/ComponentStorage';

export class RenderSystem {
  private sprites: (PIXI.Sprite | null)[] = [];

  constructor(maxEntities: number) {
    this.sprites = new Array(maxEntities).fill(null);
  }

  setSprite(entity: number, sprite: PIXI.Sprite) {
    this.sprites[entity] = sprite;
  }

  getSprite(entity: number): PIXI.Sprite | null {
    return this.sprites[entity];
  }

  getAllSprites(): (PIXI.Sprite | null)[] {
    return this.sprites;
  }

  clear() {
    this.sprites.fill(null);
  }

  update(components: ComponentStorage, dt: number = 1) {
    for (let i = 0; i < this.sprites.length; i++) {
      const sprite = this.sprites[i];
      if (sprite) {
        if (components.type[i] === EntityType.NONE) {
          sprite.visible = false;
        } else {
          sprite.visible = true;
          sprite.x = components.x[i];
          sprite.y = components.y[i];

          // Custom visual animations for projectiles
          if (components.type[i] === EntityType.PROJECTILE) {
            const subType = components.subType[i];
            if (subType === 4 || subType === 7) {
              // Spin Boomerangs (4) and Whirlwind Cyclones (7)
              sprite.rotation += 0.15 * dt;
            } else if (subType === 6) {
              // Anchor, rotate, and stretch Quantum Lasers (6) based on tracking coordinates
              sprite.anchor.set(0, 0.5);
              sprite.rotation = components.vx[i];
              sprite.width = components.vy[i];
              sprite.height = components.radius[i] * 2;
            }
          }
        }
      }
    }
  }
}
