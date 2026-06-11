import { REGISTRY } from '../data/Registry';

export interface GlobalStateData {
  gold: number;
  upgrades: Record<string, number>;
  maxUnlockedLevelIndex: number;
}

export class GlobalState {
  private data: GlobalStateData;
  
  constructor() {
    const saved = localStorage.getItem('ai_survivor_save');
    if (saved) {
      this.data = JSON.parse(saved);
    } else {
      const initialUpgrades: Record<string, number> = {};
      Object.keys(REGISTRY.metaUpgrades).forEach(key => {
        initialUpgrades[key] = 0;
      });
      this.data = { 
        gold: 0, 
        upgrades: initialUpgrades,
        maxUnlockedLevelIndex: 0 
      };
    }
    if (this.data.maxUnlockedLevelIndex === undefined) {
      this.data.maxUnlockedLevelIndex = 0;
    }
  }

  save() {
    localStorage.setItem('ai_survivor_save', JSON.stringify(this.data));
  }

  /** True when the player has banked gold or at least one upgrade purchased. */
  hasSave(): boolean {
    if (this.data.gold > 0) return true;
    return Object.values(this.data.upgrades).some(lvl => lvl > 0);
  }

  /** Wipe all progress back to zero. */
  reset(): void {
    const initialUpgrades: Record<string, number> = {};
    Object.keys(REGISTRY.metaUpgrades).forEach(key => {
      initialUpgrades[key] = 0;
    });
    this.data = { 
      gold: 0, 
      upgrades: initialUpgrades,
      maxUnlockedLevelIndex: 0
    };
    this.save();
  }

  getGold() { return this.data.gold; }
  
  addGold(amount: number) { 
    this.data.gold += amount; 
    this.save(); 
  }

  getUpgradeLevel(type: string) {
    return this.data.upgrades[type] || 0;
  }

  upgrade(type: string, cost: number) {
    if (this.data.gold >= cost) {
      this.data.gold -= cost;
      this.data.upgrades[type] = (this.data.upgrades[type] || 0) + 1;
      this.save();
      return true;
    }
    return false;
  }

  getMaxUnlockedLevelIndex() {
    return this.data.maxUnlockedLevelIndex;
  }

  unlockNextLevel() {
    const nextLevelIndex = this.data.maxUnlockedLevelIndex + 1;
    const maxIndex = Object.keys(REGISTRY.levels).length - 1;
    
    if (nextLevelIndex <= maxIndex) {
      this.data.maxUnlockedLevelIndex = nextLevelIndex;
      this.save();
      return true; // Unlocked a new level
    }
    return false; // Already at max level
  }
}
