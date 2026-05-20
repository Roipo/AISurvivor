import { ComponentStorage, EntityType } from '../ecs/ComponentStorage';
import { REGISTRY } from '../data/Registry';

export function AISystem(components: ComponentStorage, playerEntity: number, count: number) {
  const px = components.x[playerEntity];
  const py = components.y[playerEntity];
  const enemies = Object.values(REGISTRY.enemies);

  for (let i = 0; i < count; i++) {
    if (components.type[i] !== EntityType.ENEMY) continue;
    
    const subType = components.subType[i];
    const archetype = enemies[subType];
    if (!archetype) continue;
    
    const speed = archetype.speed;

    // Basic chase logic
    const dx = px - components.x[i];
    const dy = py - components.y[i];
    const len = Math.sqrt(dx * dx + dy * dy);
    
    if (len > 0) {
      components.vx[i] = (dx / len) * speed;
      components.vy[i] = (dy / len) * speed;
    } else {
      components.vx[i] = 0;
      components.vy[i] = 0;
    }
  }
}
