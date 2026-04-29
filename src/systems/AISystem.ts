import { ComponentStorage, EntityType } from '../ecs/ComponentStorage';

export function AISystem(components: ComponentStorage, playerEntity: number, speed: number, count: number) {
  const px = components.x[playerEntity];
  const py = components.y[playerEntity];

  for (let i = 0; i < count; i++) {
    if (components.type[i] !== EntityType.ENEMY) continue;
    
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
