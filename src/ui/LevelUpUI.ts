import { Engine } from '../Engine';
import { REGISTRY } from '../data/Registry';

export class LevelUpUI {
  private container: HTMLElement;
  private overlay: HTMLElement | null = null;

  constructor() {
    this.container = document.getElementById('ui-layer') || document.body;
  }

  show(engine: Engine, onSelect: () => void) {
    engine.app.ticker.stop();
    
    this.overlay = document.createElement('div');
    this.overlay.style.cssText = `
      position: absolute; top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(0,0,0,0.8); display: flex; flex-direction: column;
      align-items: center; justify-content: center; pointer-events: auto;
    `;

    const title = document.createElement('h1');
    title.innerText = "LEVEL UP!";
    title.style.color = "white";
    this.overlay.appendChild(title);

    const options = REGISTRY.inGameUpgrades;

    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.innerText = opt.name;
      btn.title = opt.description;
      btn.style.cssText = "margin: 10px; padding: 10px 20px; cursor: pointer; font-size: 18px;";
      btn.onclick = () => {
        opt.effect(engine);
        this.hide(engine);
        onSelect();
      };
      this.overlay!.appendChild(btn);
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
