import * as PIXI from 'pixi.js';
import { ComponentStorage } from '../ecs/ComponentStorage';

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

  update(components: ComponentStorage) {
    for (let i = 0; i < this.sprites.length; i++) {
      const sprite = this.sprites[i];
      if (sprite) {
        sprite.x = components.x[i];
        sprite.y = components.y[i];
      }
    }
  }
}
