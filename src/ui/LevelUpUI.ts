import { Engine } from '../Engine';
import { REGISTRY, WEAPON_INDEX_MAP } from '../data/Registry';
import { EntityType } from '../ecs/ComponentStorage';

export class LevelUpUI {
  private container: HTMLElement;
  private overlay: HTMLElement | null = null;

  constructor() {
    this.container = document.getElementById('ui-layer') || document.body;
  }

  show(engine: Engine, onSelect: () => void) {
    engine.app.ticker.stop();
    
    this.overlay = document.createElement('div');
    this.overlay.className = 'cyber-overlay';

    const title = document.createElement('h1');
    title.className = 'cyber-title-main';
    title.innerText = "UPGRADE DETECTION";
    this.overlay.appendChild(title);

    const subtitle = document.createElement('div');
    subtitle.className = 'cyber-subtitle';
    subtitle.innerText = "SELECT SYSTEM ADAPTATION MODULE";
    this.overlay.appendChild(subtitle);

    const grid = document.createElement('div');
    grid.className = 'cyber-grid';
    grid.style.flexDirection = 'column';
    grid.style.alignItems = 'center';
    this.overlay.appendChild(grid);

    const { components, em, player } = engine;
    
    // Scan ECS storage for owned weapons
    const ownedWeapons = new Map<number, number>(); // subType -> weapon entity index
    for (let i = 0; i < em.count; i++) {
      if (components.type[i] === EntityType.WEAPON && components.parent[i] === player) {
        ownedWeapons.set(components.subType[i], i);
      }
    }

    // Dynamic options pool
    interface UpgradeOption {
      name: string;
      description: string;
      effect: () => void;
    }
    const pool: UpgradeOption[] = [];

    // 1. Weapon Unlocks & Upgrades
    const weaponIndices = Object.keys(WEAPON_INDEX_MAP).map(key => parseInt(key, 10));
    for (const subIndex of weaponIndices) {
      const weaponId = WEAPON_INDEX_MAP[subIndex];
      if (!weaponId) continue;
      const archetype = REGISTRY.weapons[weaponId];
      if (!archetype) continue;

      if (ownedWeapons.has(subIndex)) {
        const weaponEntity = ownedWeapons.get(subIndex)!;
        const currentLevel = components.level[weaponEntity];
        const nextLevel = currentLevel + 1;

        const dmgBonus = Math.round(archetype.damageScale * 100);
        const cdBonus = Math.round(-archetype.intervalScale * 100);

        pool.push({
          name: `${archetype.name} (Lv. ${nextLevel})`,
          description: `System Upgrade: +${dmgBonus}% Firepower, +${cdBonus}% Reload Efficiency.`,
          effect: () => {
            components.level[weaponEntity] = nextLevel;
          }
        });
      } else {
        pool.push({
          name: `Unlock: ${archetype.name}`,
          description: `Equip secondary system: ${archetype.name}.`,
          effect: () => {
            try {
              const weaponEntity = em.createEntity();
              components.type[weaponEntity] = EntityType.WEAPON;
              components.subType[weaponEntity] = subIndex;
              components.level[weaponEntity] = 1;
              components.parent[weaponEntity] = player;
              components.timer[weaponEntity] = 0;
            } catch (e) {
              console.error(`Could not unlock weapon index ${subIndex}:`, e);
            }
          }
        });
      }
    }

    // 2. Core Stat Boosts
    REGISTRY.inGameUpgrades.forEach(opt => {
      pool.push({
        name: opt.name,
        description: opt.description,
        effect: () => {
          opt.effect(engine);
        }
      });
    });

    // 3. Selection of 3 Random Options
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const selectedOptions = shuffled.slice(0, 3);

    selectedOptions.forEach(opt => {
      const card = document.createElement('div');
      card.className = 'cyber-level-option';
      
      const name = document.createElement('div');
      name.className = 'cyber-level-name';
      name.innerText = opt.name;
      card.appendChild(name);

      const desc = document.createElement('div');
      desc.className = 'cyber-level-desc';
      desc.innerText = opt.description;
      card.appendChild(desc);

      card.onclick = () => {
        opt.effect();
        this.hide(engine);
        onSelect();
      };
      
      grid.appendChild(card);
    });

    this.container.appendChild(this.overlay);
  }

  hide(engine: Engine) {
    if (this.overlay) {
      this.container.removeChild(this.overlay);
      this.overlay = null;
    }
    engine.app.ticker.start();
  }
}
