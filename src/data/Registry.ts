export interface EnemyArchetype {
  id: string;
  health: number;
  speed: number;
  radius: number;
  color: number;
  xpValue: number;
  goldValue: number;
}

export interface WeaponArchetype {
  id: string;
  interval: number;
  projectileSpeed: number;
  damage: number;
  radius: number;
  color: number;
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
    WAND: { id: 'WAND', interval: 10, projectileSpeed: 10, damage: 10, radius: 8, color: 0xffff00 }
  },
  spawning: {
    interval: 1,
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
