import { Engine } from '../Engine';

export class HUD {
  private container: HTMLElement;
  private healthBar: HTMLElement;
  private xpBar: HTMLElement;
  private stats: HTMLElement;

  constructor() {
    this.container = document.getElementById('ui-layer') || document.body;
    
    // Using modern cyberpunk CSS classes
    this.container.innerHTML = `
      <div class="hud-container">
        <div class="hud-panel">
          <div class="hud-bar-container">
            <div class="hud-label">HP SYSTEM</div>
            <div class="hud-progress-well">
              <div id="health-bar" class="hud-progress-fill hud-hp-fill" style="width: 100%;"></div>
            </div>
          </div>
          <div class="hud-bar-container">
            <div class="hud-label">EXP LINK</div>
            <div class="hud-progress-well">
              <div id="xp-bar" class="hud-progress-fill hud-xp-fill" style="width: 0%;"></div>
            </div>
          </div>
          <div id="stats" class="hud-stats-bubble">LEVEL: 1 | CORE XP: 0/100</div>
        </div>
      </div>
    `;

    this.healthBar = document.getElementById('health-bar')!;
    this.xpBar = document.getElementById('xp-bar')!;
    this.stats = document.getElementById('stats')!;
    this.hide();
  }

  show() {
    (this.container.firstElementChild as HTMLElement).style.display = 'block';
  }

  hide() {
    (this.container.firstElementChild as HTMLElement).style.display = 'none';
  }

  update(engine: Engine) {
    if (engine.player === -1) return;

    const health = engine.components.health[engine.player];
    const maxHealth = engine.components.maxHealth[engine.player];
    const hpPercent = Math.max(0, (health / maxHealth) * 100);
    this.healthBar.style.width = `${hpPercent}%`;

    const xp = engine.xpSystem.playerXP;
    const nextXP = engine.xpSystem.xpToNextLevel;
    const level = engine.xpSystem.playerLevel;
    const xpPercent = Math.min(100, (xp / nextXP) * 100);
    this.xpBar.style.width = `${xpPercent}%`;

    const gold = engine.globalState ? engine.globalState.getGold() : 0;
    this.stats.innerHTML = `SYSTEM CORE: LEVEL ${level} | EXP: ${Math.floor(xp)}/${nextXP} | BANK: 🪙 ${gold}`;
  }
}
