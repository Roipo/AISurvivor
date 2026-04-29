import { ComponentStorage } from '../ecs/ComponentStorage';

export function MovementSystem(components: ComponentStorage, dt: number, count: number) {
  for (let i = 0; i < count; i++) {
    components.x[i] += components.vx[i] * dt;
    components.y[i] += components.vy[i] * dt;
  }
}
