import { GlobalState } from '../state/GlobalState';
import { ThemeManager } from './ThemeManager';
import { SettingsPanel } from './SettingsPanel';

export class MainMenu {
  private overlay: HTMLElement | null = null;
  private settingsPanel: SettingsPanel | null = null;
  private container: HTMLElement;

  constructor() {
    this.container = document.getElementById('ui-layer') || document.body;
  }

  show(
    globalState: GlobalState,
    themeManager: ThemeManager,
    onNewGame: () => void,
    onContinue: () => void,
  ): void {
    // Synchronously remove any lingering overlay before creating a fresh one
    if (this.overlay?.parentElement) {
      this.overlay.parentElement.removeChild(this.overlay);
    }
    this.overlay = document.createElement('div');
    this.overlay.className = 'cyber-overlay main-menu-overlay';

    // ── Background particles (pure CSS) ────────────────────────────────────
    const particles = document.createElement('div');
    particles.className = 'menu-particles';
    for (let i = 0; i < 20; i++) {
      const p = document.createElement('div');
      p.className = 'menu-particle';
      p.style.left = `${Math.random() * 100}%`;
      p.style.animationDelay = `${Math.random() * 8}s`;
      p.style.animationDuration = `${6 + Math.random() * 10}s`;
      p.style.width = p.style.height = `${2 + Math.random() * 3}px`;
      p.style.opacity = `${0.2 + Math.random() * 0.5}`;
      particles.appendChild(p);
    }
    this.overlay.appendChild(particles);

    // ── Content wrapper ─────────────────────────────────────────────────────
    const content = document.createElement('div');
    content.className = 'main-menu-content';
    this.overlay.appendChild(content);

    // ── Logo area ───────────────────────────────────────────────────────────
    const logoArea = document.createElement('div');
    logoArea.className = 'main-menu-logo';

    const titleLine1 = document.createElement('div');
    titleLine1.className = 'menu-title-line1';
    titleLine1.innerText = 'THOMAS WAS';
    logoArea.appendChild(titleLine1);

    const titleLine2 = document.createElement('div');
    titleLine2.className = 'menu-title-line2';
    titleLine2.innerText = 'SURVIVING';
    logoArea.appendChild(titleLine2);

    const tagline = document.createElement('div');
    tagline.className = 'menu-tagline';
    tagline.innerText = 'AI SURVIVOR ENGINE · v0.1';
    logoArea.appendChild(tagline);

    content.appendChild(logoArea);

    // ── Menu buttons ────────────────────────────────────────────────────────
    const btnList = document.createElement('div');
    btnList.className = 'main-menu-buttons';
    content.appendChild(btnList);

    // New Game
    const newGameBtn = this.makeMenuBtn(
      '⚡ NEW GAME',
      'Reset all progress and start fresh',
      false,
      () => {
        globalState.reset();
        this.hide();
        onNewGame();
      },
    );
    newGameBtn.classList.add('menu-btn--primary');
    btnList.appendChild(newGameBtn);

    // Continue — only active if there's accumulated progress
    const hasSave = globalState.hasSave();
    const continueBtn = this.makeMenuBtn(
      '▶ CONTINUE',
      hasSave ? 'Resume with banked gold & upgrades' : 'No active session — play first',
      !hasSave,
      () => {
        this.hide();
        onContinue();
      },
    );
    btnList.appendChild(continueBtn);

    // Settings
    const settingsBtn = this.makeMenuBtn(
      '⚙ SETTINGS',
      'Theme, display & controls',
      false,
      () => {
        if (!this.settingsPanel) {
          this.settingsPanel = new SettingsPanel(this.container);
        }
        // Hide main menu content while settings open
        content.style.display = 'none';
        this.settingsPanel.show(themeManager, () => {
          content.style.display = '';
          this.settingsPanel = null;
        });
      },
    );
    btnList.appendChild(settingsBtn);

    // ── Footer ──────────────────────────────────────────────────────────────
    const footer = document.createElement('div');
    footer.className = 'main-menu-footer';
    footer.innerText = 'WASD / Arrow keys to move · Survive as long as possible';
    content.appendChild(footer);

    this.container.appendChild(this.overlay);
  }

  hide(): void {
    if (this.overlay) {
      this.overlay.style.animation = 'fadeOut 0.25s ease-out forwards';
      setTimeout(() => {
        if (this.overlay?.parentElement) {
          this.overlay.parentElement.removeChild(this.overlay);
        }
        this.overlay = null;
      }, 250);
    }
  }

  private makeMenuBtn(
    label: string,
    subtitle: string,
    disabled: boolean,
    onClick: () => void,
  ): HTMLElement {
    const btn = document.createElement('button');
    btn.className = `menu-btn${disabled ? ' menu-btn--disabled' : ''}`;
    btn.disabled = disabled;

    const labelEl = document.createElement('span');
    labelEl.className = 'menu-btn-label';
    labelEl.innerText = label;

    const subEl = document.createElement('span');
    subEl.className = 'menu-btn-sub';
    subEl.innerText = subtitle;

    btn.appendChild(labelEl);
    btn.appendChild(subEl);
    btn.onclick = disabled ? null : onClick;
    return btn;
  }
}
