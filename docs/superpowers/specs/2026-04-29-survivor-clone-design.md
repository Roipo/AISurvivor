# Project Specification: AI Survivor (Refactored)

## 1. Overview
A high-performance "Survivor-like" game using a data-oriented Entity Component System (ECS). The core focus is on a **data-driven** architecture where entity behavior and stats are defined in external registries rather than hardcoded in systems.

## 2. Tech Stack
- **Engine:** PixiJS (v8+)
- **Architecture:** 
    - **ECS:** Data-Oriented (SoA) for state.
    - **Data-Driven:** All entity stats (health, speed, damage) and system configs (spawn rates, weapon intervals) reside in a central **Registry**.
    - **Isolation:** The `Engine` acts only as a runner. Gameplay logic is encapsulated in isolated systems and state controllers.

## 3. Data-Driven Architecture

### 3.1 Registry (Single Source of Truth)
A central data structure defining archetypes:
- **Enemy Registry:** Defines health, speed, and sprite info for different enemy types.
- **Weapon Registry:** Defines intervals, projectile speeds, and damage for weapons.
- **Player Registry:** Defines starting stats and progression curves.

### 3.2 Component Storage (SoA)
Existing components will be expanded to support more dynamic behavior:
- `x[]`, `y[]`, `vx[]`, `vy[]`
- `health[]`, `maxHealth[]`
- `type[]` (Player, Enemy, Projectile, XP)
- `subType[]` (Index into registries)
- `radius[]`
- `timer[]` (General purpose timers for weapons/spawning)

## 4. Systems Isolation

### Core Systems (Engine)
- **MovementSystem:** Generic position update.
- **RenderSystem:** Generic sprite synchronization.
- **CollisionSystem:** Generic spatial partitioning and hit detection based on `radius`.

### Gameplay Systems (Dynamic)
- **ArchetypeSystem:** Applies stats from the Registry to new entities based on their `subType`.
- **TargetingSystem:** Shared logic for finding targets (e.g., nearest enemy).
- **SpawnSystem:** Uses a wave configuration data structure to decide what and where to spawn.

## 5. Meta-Progression & Persistence
- **Global State:** A central store for gold and permanent unlocks.
- **Persistence:** Middleware to sync Global State with `localStorage`.
- **Shop:** A decoupled UI component that modifies the Global State.

## 6. Development Phases (Revised)
1. **Refactor Phase:**
    - Implement the `Registry` system.
    - Decouple `Engine.ts` from specific gameplay logic.
    - Standardize `CollisionSystem` to use the `radius` component.
2. **Expansion Phase:**
    - Add multiple weapon types via data definitions.
    - Implement a "Wave" system for spawning.
3. **Meta Phase:**
    - Implement persistent Global State.
    - Build the Shop and Main Menu.

## 7. Success Criteria
- Adding a new enemy type requires only a JSON/Object entry in the Registry.
- The `Engine` can run different "modes" (e.g., Shop mode vs. Game mode) by swapping state controllers.
- 0 hardcoded "magic numbers" in the system loop.
