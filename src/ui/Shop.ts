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
    this.overlay.className = 'cyber-overlay';

    // Game Title
    const gameTitle = document.createElement('h1');
    gameTitle.className = 'cyber-title-main';
    gameTitle.innerText = "THOMAS WAS SURVIVING";
    this.overlay.appendChild(gameTitle);

    // Meta Shop Title
    const title = document.createElement('div');
    title.className = 'cyber-subtitle';
    title.innerText = "SYSTEM ENGINE CORE - UPGRADES";
    this.overlay.appendChild(title);

    // Gold Display
    const goldDisplay = document.createElement('div');
    goldDisplay.className = 'cyber-gold-display';
    goldDisplay.innerHTML = `<span>GOLD BANK:</span> <span id="shop-gold-val" style="font-weight: 900;">${globalState.getGold()}</span>`;
    this.overlay.appendChild(goldDisplay);

    // Grid Container
    const upgradeContainer = document.createElement('div');
    upgradeContainer.className = 'cyber-grid';
    this.overlay.appendChild(upgradeContainer);

    Object.values(REGISTRY.metaUpgrades).forEach(upgrade => {
      this.createUpgradeCard(upgradeContainer, upgrade, globalState);
    });

    // Start Button
    const startBtn = document.createElement('button');
    startBtn.className = 'cyber-btn-accent';
    startBtn.innerText = "BOOT MISSION ENGINE";
    startBtn.onclick = () => {
      this.hide();
      onStartGame();
    };
    this.overlay.appendChild(startBtn);

    this.container.appendChild(this.overlay);
  }

  private createUpgradeCard(parent: HTMLElement, meta: MetaUpgrade, globalState: GlobalState) {
    const card = document.createElement('div');
    card.className = 'cyber-card';

    const titleEl = document.createElement('div');
    titleEl.className = 'cyber-card-name';
    titleEl.innerText = meta.name;
    card.appendChild(titleEl);

    const levelEl = document.createElement('div');
    levelEl.className = 'cyber-card-level';
    card.appendChild(levelEl);

    const purchaseBtn = document.createElement('button');
    purchaseBtn.className = 'cyber-btn';
    purchaseBtn.style.width = '100%';
    
    const costContainer = document.createElement('div');
    costContainer.className = 'cyber-card-cost';
    costContainer.appendChild(purchaseBtn);
    card.appendChild(costContainer);

    const updateText = () => {
      const level = globalState.getUpgradeLevel(meta.id);
      const cost = meta.costBase + (level * meta.costMultiplier * 100); 
      levelEl.innerText = `SYSTEM LEVEL: ${level}`;
      purchaseBtn.innerText = `BUY: 🪙 ${cost}`;
    };

    updateText();
    purchaseBtn.onclick = () => {
      const level = globalState.getUpgradeLevel(meta.id);
      const cost = meta.costBase + (level * meta.costMultiplier * 100);
      if (globalState.upgrade(meta.id, cost)) {
        updateText();
        const goldValEl = document.getElementById('shop-gold-val');
        if (goldValEl) goldValEl.innerText = `${globalState.getGold()}`;
      } else {
        this.showToast("INSUFFICIENT BANKED GOLD. MISSION DEPLOYMENT REQUIRED.");
      }
    };

    parent.appendChild(card);
  }

  private showToast(message: string) {
    let toast = document.getElementById('cyber-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'cyber-toast';
      toast.className = 'cyber-toast';
      toast.innerHTML = `
        <div class="cyber-toast-header">SECURITY ACCESS ALERT</div>
        <div class="cyber-toast-body" id="cyber-toast-msg"></div>
      `;
      document.body.appendChild(toast);
    }
    
    const msgEl = document.getElementById('cyber-toast-msg');
    if (msgEl) msgEl.innerText = message;
    
    toast.classList.add('show');
    
    // Auto hide after 3 seconds
    setTimeout(() => {
      toast?.classList.remove('show');
    }, 3000);
  }

  hide() {
    if (this.overlay) {
      this.container.removeChild(this.overlay);
      this.overlay = null;
    }
  }
}
