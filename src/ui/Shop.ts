import { GlobalState } from '../state/GlobalState';
import { REGISTRY, MetaUpgrade } from '../data/Registry';

export class Shop {
  private container: HTMLElement;
  private overlay: HTMLElement | null = null;

  constructor() {
    this.container = document.getElementById('ui-layer') || document.body;
  }

  show(globalState: GlobalState, onStartGame: () => void) {
    this.overlay = document.createElement('div');
    this.overlay.style.cssText = `
      position: absolute; top: 0; left: 0; width: 100%; height: 100%;
      background: #2c3e50; display: flex; flex-direction: column;
      align-items: center; justify-content: center; pointer-events: auto;
      color: white; font-family: sans-serif;
    `;

    const gameTitle = document.createElement('h1');
    gameTitle.innerText = "Thomas was surviving";
    gameTitle.style.fontSize = "48px";
    gameTitle.style.marginBottom = "100px";
    this.overlay.appendChild(gameTitle);

    const title = document.createElement('h1');
    title.innerText = "META SHOP";
    title.style.marginTop = "0px";
    title.style.opacity = "0.7";
    this.overlay.appendChild(title);

    const goldDisplay = document.createElement('div');
    goldDisplay.id = "shop-gold";
    goldDisplay.innerText = `Gold: ${globalState.getGold()}`;
    goldDisplay.style.fontSize = "24px";
    goldDisplay.style.marginBottom = "20px";
    this.overlay.appendChild(goldDisplay);

    const upgradeContainer = document.createElement('div');
    upgradeContainer.style.display = "flex";
    upgradeContainer.style.gap = "20px";
    this.overlay.appendChild(upgradeContainer);

    Object.values(REGISTRY.metaUpgrades).forEach(upgrade => {
      this.createUpgradeButton(upgradeContainer, upgrade, globalState);
    });

    const startBtn = document.createElement('button');
    startBtn.innerText = "START MISSION";
    startBtn.style.cssText = "margin-top: 40px; padding: 15px 30px; cursor: pointer; font-size: 20px; background: #27ae60; color: white; border: none; border-radius: 5px;";
    startBtn.onclick = () => {
      this.hide();
      onStartGame();
    };
    this.overlay.appendChild(startBtn);

    this.container.appendChild(this.overlay);
  }

  private createUpgradeButton(parent: HTMLElement, meta: MetaUpgrade, globalState: GlobalState) {
    const btn = document.createElement('button');
    const updateText = () => {
      const level = globalState.getUpgradeLevel(meta.id);
      const cost = meta.costBase + (level * meta.costMultiplier * 100); 
      btn.innerHTML = `Upgrade ${meta.name}<br>Level: ${level}<br>Cost: ${cost}`;
    };

    updateText();
    btn.style.cssText = "padding: 10px; width: 150px; cursor: pointer; font-size: 16px;";
    btn.onclick = () => {
      const level = globalState.getUpgradeLevel(meta.id);
      const cost = meta.costBase + (level * meta.costMultiplier * 100);
      if (globalState.upgrade(meta.id, cost)) {
        updateText();
        document.getElementById('shop-gold')!.innerText = `Gold: ${globalState.getGold()}`;
      } else {
        alert("Not enough gold!");
      }
    };
    parent.appendChild(btn);
  }

  hide() {
    if (this.overlay) {
      this.container.removeChild(this.overlay);
      this.overlay = null;
    }
  }
}
