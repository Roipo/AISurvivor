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
  spawning: {
    interval: number;
    distance: number;
  };
  metaUpgrades: Record<string, MetaUpgrade>;
  inGameUpgrades: InGameUpgrade[];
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
    startingXPToNextLevel: 100,
    xpLevelMultiplier: 1.2
  },
  enemies: {
    BASIC: { id: 'BASIC', health: 10, speed: 2, radius: 12, color: 0xff0000, xpValue: 10, goldValue: 1 },
    FAST: { id: 'FAST', health: 5, speed: 4, radius: 10, color: 0xffaa00, xpValue: 15, goldValue: 2 }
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
  spawning: {
    interval: 60,
    distance: 600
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
  ]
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
