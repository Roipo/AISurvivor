export interface EnemyArchetype {
  id: string;
  health: number;
  speed: number;
  radius: number;
  color: number;
  xpValue: number;
  goldValue: number;
}

export type WeaponBehavior = 
  | 'WAND' 
  | 'ORBITAL' 
  | 'AOE_STRIKE' 
  | 'DIRECTIONAL_SPREAD'
  | 'BOOMERANG'
  | 'MINE_LAYING'
  | 'LASER_BEAM'
  | 'WHIRLWIND'
  | 'SENTRY_TURRET';

export interface WeaponArchetype {
  id: string;
  name: string;
  behavior: WeaponBehavior;
  interval: number;
  projectileSpeed: number;
  damage: number;
  radius: number;
  color: number;
  damageScale: number;      // e.g. 0.20 for +20% damage per level
  intervalScale: number;    // e.g. -0.05 for -5% cooldown per level
  speedScale: number;       // e.g. 0.10 for +10% projectile speed per level
  radiusScale: number;      // e.g. 0.10 for +10% radius per level
}

export interface MetaUpgrade {
  id: string;
  name: string;
  costBase: number;
  costMultiplier: number;
  bonusPerLevel: number;
}

export interface InGameUpgrade {
  id: string;
  name: string;
  description: string;
  effect: (engine: any) => void;
}

export type CompletionTarget = 
  | { type: 'TIME', minutes: number }
  | { type: 'SCORE', amount: number }
  | { type: 'UPGRADES', count: number };

export interface ScriptedSpawn {
  minute: number;
  enemyType: number;
  count: number;
}

export interface ProceduralSpawn {
  enemyType: number;
  intervalSeconds: number; // How often this spawn event occurs
  baseCount: number; // Initial number of enemies spawned
  countIncreasePerMinute: number; // Linear growth in enemy count over time
  startTimeMinute: number; // When does this procedural rule start applying
  endTimeMinute?: number; // Optional end time for this rule
}

export interface LevelArchetype {
  id: string;
  name: string;
  completionTarget: CompletionTarget;
  scriptedSpawns: ScriptedSpawn[];
  proceduralSpawns: ProceduralSpawn[];
}

export interface Registry {
  player: { 
    id: string; 
    health: number; 
    speed: number; 
    radius: number;
    color: number;
    pickupRadius: number;
    collectionRadius: number;
    magnetismSpeed: number;
    startingXPToNextLevel: number;
    xpLevelMultiplier: number;
  };
  enemies: Record<string, EnemyArchetype>;
  weapons: Record<string, WeaponArchetype>;
  difficulty: {
    spawnIntervalMin: number;
    spawnIntervalMax: number;
    spawnDistance: number;
    statScalePerMinute: number;
    hardModeMinute: number;
    swarmSurgeMinute: number;
  };
  metaUpgrades: Record<string, MetaUpgrade>;
  inGameUpgrades: InGameUpgrade[];
  levels: Record<string, LevelArchetype>;
}

export const REGISTRY: Registry = {
  player: { 
    id: 'PLAYER', 
    health: 100, 
    speed: 5, 
    radius: 16,
    color: 0x00ff00,
    pickupRadius: 100,
    collectionRadius: 20,
    magnetismSpeed: 8,
    startingXPToNextLevel: 40,
    xpLevelMultiplier: 1.12
  },
  enemies: {
    BASIC:         { id: 'BASIC',         health: 10,  speed: 2.0, radius: 12, color: 0xff0000, xpValue: 15,  goldValue: 1 },
    FAST:          { id: 'FAST',          health: 5,   speed: 4.0, radius: 10, color: 0xffaa00, xpValue: 20,  goldValue: 2 },
    TANK:          { id: 'TANK',          health: 50,  speed: 1.2, radius: 22, color: 0x00cc44, xpValue: 50,  goldValue: 5 },
    SWARM:         { id: 'SWARM',         health: 3,   speed: 4.5, radius: 6,  color: 0xff44cc, xpValue: 8,   goldValue: 1 },
    SPLITTER:      { id: 'SPLITTER',      health: 20,  speed: 2.2, radius: 16, color: 0xaa00ff, xpValue: 30,  goldValue: 3 },
    MINI_SPLITTER: { id: 'MINI_SPLITTER', health: 5,   speed: 3.0, radius: 8,  color: 0xcc88ff, xpValue: 12,  goldValue: 1 },
    RANGED:        { id: 'RANGED',        health: 15,  speed: 1.8, radius: 13, color: 0xff00cc, xpValue: 25,  goldValue: 3 },
    BOSS:          { id: 'BOSS',          health: 200, speed: 1.5, radius: 36, color: 0xcc0011, xpValue: 200, goldValue: 20 }
  },
  weapons: {
    WAND: {
      id: 'WAND',
      name: 'Energy Wand',
      behavior: 'WAND',
      interval: 40,
      projectileSpeed: 10,
      damage: 10,
      radius: 8,
      color: 0xffff00,
      damageScale: 0.20,
      intervalScale: -0.05,
      speedScale: 0.05,
      radiusScale: 0.05
    },
    ORBITAL: {
      id: 'ORBITAL',
      name: 'Plasma Shield',
      behavior: 'ORBITAL',
      interval: 60, // How often it spawns/renews the shield ring
      projectileSpeed: 0.05, // Used as angular speed for rotation
      damage: 15,
      radius: 12, // Visual size of orbiting bubble
      color: 0x00ffff,
      damageScale: 0.25,
      intervalScale: -0.05,
      speedScale: 0.10,
      radiusScale: 0.10
    },
    AOE_STRIKE: {
      id: 'AOE_STRIKE',
      name: 'Lightning Strike',
      behavior: 'AOE_STRIKE',
      interval: 120,
      projectileSpeed: 0,
      damage: 30,
      radius: 40, // Strike impact area radius
      color: 0xff00ff,
      damageScale: 0.30,
      intervalScale: -0.08,
      speedScale: 0,
      radiusScale: 0.15
    },
    DIRECTIONAL_SPREAD: {
      id: 'DIRECTIONAL_SPREAD',
      name: 'Cyber Dagger',
      behavior: 'DIRECTIONAL_SPREAD',
      interval: 50,
      projectileSpeed: 12,
      damage: 12,
      radius: 6,
      color: 0xffa500,
      damageScale: 0.15,
      intervalScale: -0.05,
      speedScale: 0.05,
      radiusScale: 0.05
    },
    BOOMERANG: {
      id: 'BOOMERANG',
      name: 'Cyber Boomerang',
      behavior: 'BOOMERANG',
      interval: 80,
      projectileSpeed: 8,
      damage: 18,
      radius: 10,
      color: 0x33ff57,
      damageScale: 0.20,
      intervalScale: -0.05,
      speedScale: 0.08,
      radiusScale: 0.05
    },
    MINE_LAYING: {
      id: 'MINE_LAYING',
      name: 'Proximity Mine',
      behavior: 'MINE_LAYING',
      interval: 100,
      projectileSpeed: 0,
      damage: 40,
      radius: 8,
      color: 0xff0055,
      damageScale: 0.30,
      intervalScale: -0.06,
      speedScale: 0,
      radiusScale: 0.10
    },
    LASER_BEAM: {
      id: 'LASER_BEAM',
      name: 'Quantum Laser',
      behavior: 'LASER_BEAM',
      interval: 70,
      projectileSpeed: 0,
      damage: 8,
      radius: 6,
      color: 0x00f0ff,
      damageScale: 0.25,
      intervalScale: -0.05,
      speedScale: 0,
      radiusScale: 0.10
    },
    WHIRLWIND: {
      id: 'WHIRLWIND',
      name: 'Aero Cyclone',
      behavior: 'WHIRLWIND',
      interval: 90,
      projectileSpeed: 2,
      damage: 14,
      radius: 12,
      color: 0xe0e0e0,
      damageScale: 0.20,
      intervalScale: -0.05,
      speedScale: 0.05,
      radiusScale: 0.05
    },
    SENTRY_TURRET: {
      id: 'SENTRY_TURRET',
      name: 'Defense Sentry',
      behavior: 'SENTRY_TURRET',
      interval: 200,
      projectileSpeed: 0,
      damage: 10,
      radius: 14,
      color: 0xffb800,
      damageScale: 0.20,
      intervalScale: -0.05,
      speedScale: 0.05,
      radiusScale: 0.05
    }
  },
  difficulty: {
    spawnIntervalMin: 8,
    spawnIntervalMax: 20,
    spawnDistance: 600,
    statScalePerMinute: 0.15,
    hardModeMinute: 3,
    swarmSurgeMinute: 5,
  },
  metaUpgrades: {
    health: { id: 'health', name: 'Health', costBase: 100, costMultiplier: 1, bonusPerLevel: 20 },
    speed: { id: 'speed', name: 'Speed', costBase: 100, costMultiplier: 1, bonusPerLevel: 0.5 }
  },
  inGameUpgrades: [
    { 
      id: 'health_up', 
      name: 'Max Health +20', 
      description: 'Increases max health', 
      effect: (engine) => { engine.components.health[engine.player] += 20; } 
    },
    { 
      id: 'speed_up', 
      name: 'Move Speed +0.5', 
      description: 'Increases movement speed', 
      effect: (engine) => { engine.playerSpeedBonus += 0.5; } 
    }
  ],
  levels: {
    STAGE_1: {
      id: 'STAGE_1',
      name: 'The Awakening',
      completionTarget: { type: 'TIME', minutes: 5 },
      scriptedSpawns: [
        { minute: 3, enemyType: 7 /* BOSS */, count: 1 },
        { minute: 5, enemyType: 7 /* BOSS */, count: 2 }
      ],
      proceduralSpawns: [
        // Basic enemies start immediately, growing over time
        { enemyType: 0 /* BASIC */, intervalSeconds: 2, baseCount: 1, countIncreasePerMinute: 0.5, startTimeMinute: 0 },
        // Fast enemies start at 1 minute
        { enemyType: 1 /* FAST */, intervalSeconds: 5, baseCount: 1, countIncreasePerMinute: 0.2, startTimeMinute: 1 },
        // Tank enemies start at 2 minutes
        { enemyType: 2 /* TANK */, intervalSeconds: 10, baseCount: 1, countIncreasePerMinute: 0.1, startTimeMinute: 2 },
        // Ranged enemies start at 2.5 minutes
        { enemyType: 6 /* RANGED */, intervalSeconds: 8, baseCount: 1, countIncreasePerMinute: 0.2, startTimeMinute: 2.5 },
        // Swarms start appearing in bursts from minute 3
        { enemyType: 3 /* SWARM */, intervalSeconds: 15, baseCount: 5, countIncreasePerMinute: 2, startTimeMinute: 3 }
      ]
    }
  }
};

export const WEAPON_INDEX_MAP: Record<number, string> = {
  0: 'WAND',
  1: 'ORBITAL',
  2: 'AOE_STRIKE',
  3: 'DIRECTIONAL_SPREAD',
  4: 'BOOMERANG',
  5: 'MINE_LAYING',
  6: 'LASER_BEAM',
  7: 'WHIRLWIND',
  8: 'SENTRY_TURRET'
};

export const WEAPON_ID_MAP: Record<string, number> = {
  'WAND': 0,
  'ORBITAL': 1,
  'AOE_STRIKE': 2,
  'DIRECTIONAL_SPREAD': 3,
  'BOOMERANG': 4,
  'MINE_LAYING': 5,
  'LASER_BEAM': 6,
  'WHIRLWIND': 7,
  'SENTRY_TURRET': 8
};

// Enemy subType index → registry key (ordered to match Object.values(REGISTRY.enemies))
export const ENEMY_INDEX_MAP: Record<number, string> = {
  0: 'BASIC',
  1: 'FAST',
  2: 'TANK',
  3: 'SWARM',
  4: 'SPLITTER',
  5: 'MINI_SPLITTER',
  6: 'RANGED',
  7: 'BOSS'
};

// Named constants for clarity throughout the codebase
export const ENEMY_SUBTYPE = {
  BASIC:         0,
  FAST:          1,
  TANK:          2,
  SWARM:         3,
  SPLITTER:      4,
  MINI_SPLITTER: 5,
  RANGED:        6,
  BOSS:          7,
} as const;
