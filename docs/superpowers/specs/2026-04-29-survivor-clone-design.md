# Project Specification: AI Survivor (Vampire Survivor Clone)

## 1. Overview
A high-performance "Survivor-like" game built for the web. The focus is on handling thousands of entities simultaneously using a data-oriented Entity Component System (ECS) and PixiJS for rendering.

## 2. Tech Stack
- **Engine:** PixiJS (v8+)
- **Language:** TypeScript
- **Architecture:** Custom Data-Oriented ECS using Typed Arrays (Float32Array) for state.
- **UI:** DOM-based overlay for menus and leveling.
- **Assets:** Placeholder shapes (Rectangles for player/enemies, Circles for projectiles).

## 3. ECS Architecture

### Entities
Unique integer IDs managed by an `EntityManager`.

### Components (Data Layout)
Components use a "Structure of Arrays" (SoA) approach for cache efficiency.
- **Position:** `x[]`, `y[]`
- **Velocity:** `vx[]`, `vy[]`
- **Health:** `current[]`, `max[]`
- **Stats:** `speed[]`, `damage[]`, `attackInterval[]`, `pickupRange[]`
- **Sprite:** Mapping of EntityID -> PixiJS Sprite instance.
- **Collidable:** `radius[]`, `type[]` (Player, Enemy, Projectile, XP).
- **Weapon:** `cooldown[]`, `level[]`, `type[]`.

### Systems (Execution Order)
1. **InputSystem:** Reads keyboard state and updates Player Velocity.
2. **AISystem:** Calculates direction for enemies (steering toward player).
3. **MovementSystem:** `pos.x += vel.vx * dt`, `pos.y += vel.vy * dt`.
4. **CollisionSystem:** 
    - Spatial Partitioning (Grid-based) for fast lookups.
    - Resolves Enemy -> Player damage.
    - Resolves Projectile -> Enemy damage.
    - Resolves XP -> Player collection.
5. **WeaponSystem:** Updates cooldowns and spawns Projectile entities.
6. **HealthSystem:** Removes entities with `health <= 0` and triggers XP drops.
7. **RenderSystem:** Synchronizes ECS Position with PixiJS Sprite positions.

## 4. Gameplay Loop

### The Run
- **Spawning:** Enemies spawn in waves outside the camera. Spawn rate and health increase every 60 seconds.
- **Leveling:** 
    - Collecting XP gems fills a bar.
    - On level up, the game pauses, and the user chooses one of three random upgrades (e.g., "Attack Speed +10%", "New Weapon: Fireball").
- **GameOver:** Player health reaches 0. Shows stats and gold earned.

### Meta-Progression
- **Currency:** Enemies have a small chance to drop Gold.
- **Shop:** Permanent upgrades (Health, Speed, Damage) persisted in `localStorage`.

## 5. Development Phases
1. **Core Engine:** ECS setup + PixiJS stage + Movement.
2. **Combat:** Basic enemy spawning + Auto-firing weapon + Collision.
3. **Loop:** XP collection + Level up UI + Stat upgrades.
4. **Polish:** Timer + Meta-shop + Basic placeholder visuals (colors/shapes).

## 6. Success Criteria
- Maintain 60 FPS with 1,000+ enemies on screen.
- Functional save/load for meta-progression.
- Completed "game loop" (Start -> Play -> Die -> Upgrade -> Repeat).
