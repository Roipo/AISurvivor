# AI Survivor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a functional Vampire Survivor clone with high-performance ECS and PixiJS.

**Architecture:** Data-oriented ECS using Typed Arrays for state management. PixiJS handles rendering, while DOM handles the UI/Meta-progression.

**Tech Stack:** TypeScript, PixiJS v8, Vitest (for testing), Vite (for bundling).

---

### Task 1: Environment Setup

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`

- [ ] **Step 1: Initialize package.json**
```json
{
  "name": "ai-survivor",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest"
  },
  "dependencies": {
    "pixi.js": "^8.0.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "vite": "^5.0.0",
    "vitest": "^1.0.0"
  }
}
```

- [ ] **Step 2: Initialize tsconfig.json**
```json
{
  "compilerOptions": {
    "target": "ESNext",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

- [ ] **Step 3: Create index.html**
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Survivor</title>
    <style>
        body { margin: 0; overflow: hidden; background: #000; }
        #ui-layer { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; color: white; font-family: sans-serif; }
    </style>
</head>
<body>
    <div id="ui-layer"></div>
    <script type="module" src="/src/main.ts"></script>
</body>
</html>
```

- [ ] **Step 4: Commit**
```bash
git add package.json tsconfig.json vite.config.ts index.html
git commit -m "chore: initial project setup"
```

---

### Task 2: Core ECS - EntityManager

**Files:**
- Create: `src/ecs/EntityManager.ts`
- Test: `src/ecs/EntityManager.test.ts`

- [ ] **Step 1: Write failing test for EntityManager**
```typescript
import { describe, it, expect } from 'vitest';
import { EntityManager } from './EntityManager';

describe('EntityManager', () => {
  it('should create unique entity IDs', () => {
    const em = new EntityManager(100);
    const e1 = em.createEntity();
    const e2 = em.createEntity();
    expect(e1).toBe(0);
    expect(e2).toBe(1);
  });
});
```

- [ ] **Step 2: Implement EntityManager**
```typescript
export class EntityManager {
  private nextId = 0;
  constructor(public readonly maxEntities: number) {}
  createEntity(): number {
    if (this.nextId >= this.maxEntities) throw new Error('Max entities reached');
    return this.nextId++;
  }
}
```

- [ ] **Step 3: Run tests**
Run: `npm test`

- [ ] **Step 4: Commit**
```bash
git add src/ecs/EntityManager.ts src/ecs/EntityManager.test.ts
git commit -m "feat: add EntityManager"
```

---

### Task 3: ECS Component Storage (SoA)

**Files:**
- Create: `src/ecs/ComponentStorage.ts`
- Test: `src/ecs/ComponentStorage.test.ts`

- [ ] **Step 1: Write test for Typed Array storage**
```typescript
import { describe, it, expect } from 'vitest';
import { ComponentStorage } from './ComponentStorage';

describe('ComponentStorage', () => {
  it('should store and retrieve values', () => {
    const storage = new ComponentStorage(100);
    storage.x[5] = 10.5;
    expect(storage.x[5]).toBe(10.5);
  });
});
```

- [ ] **Step 2: Implement ComponentStorage**
```typescript
export class ComponentStorage {
  public x: Float32Array;
  public y: Float32Array;
  public vx: Float32Array;
  public vy: Float32Array;
  public health: Float32Array;

  constructor(maxEntities: number) {
    this.x = new Float32Array(maxEntities);
    this.y = new Float32Array(maxEntities);
    this.vx = new Float32Array(maxEntities);
    this.vy = new Float32Array(maxEntities);
    this.health = new Float32Array(maxEntities);
  }
}
```

- [ ] **Step 3: Run tests and commit**
```bash
git add src/ecs/ComponentStorage.ts src/ecs/ComponentStorage.test.ts
git commit -m "feat: add ComponentStorage with SoA"
```

---

### Task 4: PixiJS Initialization & Main Loop

**Files:**
- Create: `src/main.ts`
- Create: `src/Engine.ts`

- [ ] **Step 1: Implement Engine boilerplate**
```typescript
import * as PIXI from 'pixi.js';
import { EntityManager } from './ecs/EntityManager';
import { ComponentStorage } from './ecs/ComponentStorage';

export class Engine {
  public app: PIXI.Application;
  public em: EntityManager;
  public components: ComponentStorage;

  constructor() {
    this.app = new PIXI.Application();
    this.em = new EntityManager(10000);
    this.components = new ComponentStorage(10000);
  }

  async init() {
    await this.app.init({ background: '#1099bb', resizeTo: window });
    document.body.appendChild(this.app.canvas);
    this.app.ticker.add((ticker) => this.update(ticker.deltaTime));
  }

  update(dt: number) {
    // Systems will go here
  }
}
```

- [ ] **Step 2: Initialize in main.ts**
```typescript
import { Engine } from './Engine';
const engine = new Engine();
engine.init();
```

- [ ] **Step 3: Commit**
```bash
git add src/main.ts src/Engine.ts
git commit -m "feat: initialize PixiJS and main loop"
```

---

### Task 5: Movement System

**Files:**
- Create: `src/systems/MovementSystem.ts`

- [ ] **Step 1: Implement MovementSystem**
```typescript
import { ComponentStorage } from '../ecs/ComponentStorage';

export function MovementSystem(components: ComponentStorage, dt: number, count: number) {
  for (let i = 0; i < count; i++) {
    components.x[i] += components.vx[i] * dt;
    components.y[i] += components.vy[i] * dt;
  }
}
```

- [ ] **Step 2: Integrate into Engine.update**
- [ ] **Step 3: Commit**
```bash
git add src/systems/MovementSystem.ts src/Engine.ts
git commit -m "feat: add MovementSystem"
```

---

### Task 6: Render Synchronization System

**Files:**
- Create: `src/systems/RenderSystem.ts`

- [ ] **Step 1: Implement RenderSystem**
```typescript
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
```

- [ ] **Step 2: Commit**
```bash
git add src/systems/RenderSystem.ts
git commit -m "feat: add RenderSystem"
```

---

### Task 7: Player Input & Entity Spawning

**Files:**
- Modify: `src/Engine.ts`
- Create: `src/systems/InputSystem.ts`

- [ ] **Step 1: Implement InputSystem (Keyboard listeners)**
- [ ] **Step 2: Create Player entity in Engine.init**
- [ ] **Step 3: Commit**
```bash
git add src/systems/InputSystem.ts src/Engine.ts
git commit -m "feat: add Player input and entity creation"
```

---

### Task 8: Basic Enemy AI & Spawning

**Files:**
- Create: `src/systems/AISystem.ts`
- Create: `src/systems/SpawnSystem.ts`

- [ ] **Step 1: Implement AISystem (Enemy follows Player)**
- [ ] **Step 2: Implement SpawnSystem (Randomly spawn outside viewport)**
- [ ] **Step 3: Commit**
```bash
git add src/systems/AISystem.ts src/systems/SpawnSystem.ts
git commit -m "feat: add basic enemy spawning and AI"
```

---

### Task 9: Collision & Combat Logic

**Files:**
- Create: `src/systems/CollisionSystem.ts`

- [ ] **Step 1: Implement simple grid-based or O(n^2) collision for now**
- [ ] **Step 2: Handle Projectile -> Enemy damage**
- [ ] **Step 3: Handle Enemy -> Player damage**
- [ ] **Step 4: Commit**
```bash
git add src/systems/CollisionSystem.ts
git commit -m "feat: add collision and combat"
```

---

### Task 10: XP Gems & Leveling

**Files:**
- Modify: `src/ecs/ComponentStorage.ts`
- Create: `src/systems/XPSystem.ts`

- [ ] **Step 1: Add 'type' and 'value' to ComponentStorage**
- [ ] **Step 2: Implement XP collection and Magnetism**
- [ ] **Step 3: Commit**
```bash
git add src/ecs/ComponentStorage.ts src/systems/XPSystem.ts
git commit -m "feat: add XP gems and collection"
```

---

### Task 11: UI & Meta-Progression Shop

**Files:**
- Create: `src/ui/HUD.ts`
- Create: `src/ui/Shop.ts`

- [ ] **Step 1: Implement DOM-based Shop using localStorage**
- [ ] **Step 2: Implement Level-up upgrade picker**
- [ ] **Step 3: Final Integration**
- [ ] **Step 4: Commit**
```bash
git add src/ui/HUD.ts src/ui/Shop.ts
git commit -m "feat: add UI and meta-progression shop"
```
