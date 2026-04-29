import { Engine } from '../Engine';

export class HUD {
  private container: HTMLElement;
  private healthBar: HTMLElement;
  private xpBar: HTMLElement;
  private stats: HTMLElement;

  constructor() {
    this.container = document.getElementById('ui-layer') || document.body;
    
    this.container.innerHTML = `
      <div style="padding: 10px; pointer-events: none;">
        <div id="health-container" style="width: 200px; height: 20px; border: 2px solid white; margin-bottom: 5px;">
          <div id="health-bar" style="width: 100%; height: 100%; background: red;"></div>
        </div>
        <div id="xp-container" style="width: 200px; height: 10px; border: 1px solid white; margin-bottom: 5px;">
          <div id="xp-bar" style="width: 0%; height: 100%; background: blue;"></div>
        </div>
        <div id="stats" style="font-size: 14px;">Level: 1 | XP: 0/100</div>
      </div>
    `;

    this.healthBar = document.getElementById('health-bar')!;
    this.xpBar = document.getElementById('xp-bar')!;
    this.stats = document.getElementById('stats')!;
  }

  update(engine: Engine) {
    if (engine.player === -1) return;

    const health = engine.components.health[engine.player];
    const maxHealth = 100; // Hardcoded for now
    this.healthBar.style.width = `${Math.max(0, (health / maxHealth) * 100)}%`;

    const xp = engine.xpSystem.playerXP;
    const nextXP = engine.xpSystem.xpToNextLevel;
    const level = engine.xpSystem.playerLevel;
    this.xpBar.style.width = `${(xp / nextXP) * 100}%`;

    this.stats.innerText = `Level: ${level} | XP: ${Math.floor(xp)}/${nextXP}`;
  }
}
