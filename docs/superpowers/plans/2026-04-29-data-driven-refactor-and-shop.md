# Data-Driven Refactor & Meta-Shop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor the codebase to use a data-driven "Single Source of Truth" approach and implement a persistent meta-progression shop.

**Architecture:** 
- Central **Registry** for all game data (archetypes).
- Expanded ECS components (`radius`, `subType`, `maxHealth`).
- Generic systems that read from the Registry.
- Persistent `GlobalState` using `localStorage`.

**Tech Stack:** TypeScript, PixiJS, Vitest.

---

### Task 1: The Registry (SSoT)

**Files:**
- Create: `src/data/Registry.ts`
- Test: `src/data/Registry.test.ts`

- [ ] **Step 1: Define Registry types and data**
```typescript
export interface EnemyArchetype {
  id: string;
  health: number;
  speed: number;
  radius: number;
  color: number;
  xpValue: number;
}

export interface WeaponArchetype {
  id: string;
  interval: number;
  projectileSpeed: number;
  damage: number;
  radius: number;
}

export const REGISTRY = {
  enemies: {
    BASIC: { id: 'BASIC', health: 10, speed: 2, radius: 12, color: 0xff0000, xpValue: 10 },
    FAST: { id: 'FAST', health: 5, speed: 4, radius: 10, color: 0xffaa00, xpValue: 15 }
  } as Record<string, EnemyArchetype>,
  weapons: {
    WAND: { id: 'WAND', interval: 60, projectileSpeed: 10, damage: 10, radius: 8 }
  } as Record<string, WeaponArchetype>
};
```

- [ ] **Step 2: Commit**
```bash
git add src/data/Registry.ts
git commit -m "feat: add central Registry for data-driven archetypes"
```

---

### Task 2: Component Expansion

**Files:**
- Modify: `src/ecs/ComponentStorage.ts`

- [ ] **Step 1: Add new components to SoA**
```typescript
export class ComponentStorage {
  // ... existing
  public maxHealth: Float32Array;
  public radius: Float32Array;
  public subType: Uint16Array; // Index or Hash of ID string

  constructor(maxEntities: number) {
    // ... existing
    this.maxHealth = new Float32Array(maxEntities);
    this.radius = new Float32Array(maxEntities);
    this.subType = new Uint16Array(maxEntities);
  }
}
```

- [ ] **Step 2: Commit**
```bash
git add src/ecs/ComponentStorage.ts
git commit -m "feat: expand ComponentStorage for data-driven stats"
```

---

### Task 3: Generic Collision System

**Files:**
- Modify: `src/systems/CollisionSystem.ts`

- [ ] **Step 1: Update CollisionSystem to use 'radius' component**
Remove hardcoded radii and use `components.radius[i]`.
- [ ] **Step 2: Commit**
```bash
git add src/systems/CollisionSystem.ts
git commit -m "refactor: CollisionSystem now uses radius component"
```

---

### Task 4: Data-Driven Spawning & AI

**Files:**
- Modify: `src/systems/SpawnSystem.ts`
- Modify: `src/systems/AISystem.ts`

- [ ] **Step 1: Update SpawnSystem to take archetype ID**
- [ ] **Step 2: Update AISystem to use speed from Registry based on subType**
- [ ] **Step 3: Commit**
```bash
git add src/systems/SpawnSystem.ts src/systems/AISystem.ts
git commit -m "refactor: spawning and AI are now data-driven"
```

---

### Task 5: Persistent Global State

**Files:**
- Create: `src/state/GlobalState.ts`

- [ ] **Step 1: Implement persistence logic**
```typescript
export interface GlobalStateData {
  gold: number;
  upgrades: {
    healthLevel: number;
    speedLevel: number;
  };
}

export class GlobalState {
  private data: GlobalStateData;
  
  constructor() {
    const saved = localStorage.getItem('ai_survivor_save');
    this.data = saved ? JSON.parse(saved) : { gold: 0, upgrades: { healthLevel: 0, speedLevel: 0 }};
  }

  save() {
    localStorage.setItem('ai_survivor_save', JSON.stringify(this.data));
  }

  getGold() { return this.data.gold; }
  addGold(amount: number) { this.data.gold += amount; this.save(); }
}
```

- [ ] **Step 2: Commit**
```bash
git add src/state/GlobalState.ts
git commit -m "feat: add persistent GlobalState"
```

---

### Task 6: The Meta-Shop UI

**Files:**
- Create: `src/ui/Shop.ts`

- [ ] **Step 1: Implement Shop UI with purchase buttons**
- [ ] **Step 2: Integrate into Engine (allow toggling between Shop and Game)**
- [ ] **Step 3: Commit**
```bash
git add src/ui/Shop.ts src/Engine.ts
git commit -m "feat: implement Meta-Progression Shop"
```
