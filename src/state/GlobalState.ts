import { REGISTRY } from '../data/Registry';

export interface GlobalStateData {
  gold: number;
  upgrades: Record<string, number>;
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
      this.data = { gold: 0, upgrades: initialUpgrades };
    }
  }

  save() {
    localStorage.setItem('ai_survivor_save', JSON.stringify(this.data));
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
}
