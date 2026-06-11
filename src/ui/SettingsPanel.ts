import { ThemeManager, Theme } from './ThemeManager';

export class SettingsPanel {
  private panel: HTMLElement | null = null;
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  show(themeManager: ThemeManager, onBack: () => void): void {
    if (this.panel) return;

    this.panel = document.createElement('div');
    this.panel.className = 'settings-panel';

    // ── Header ─────────────────────────────────────────────────────────────
    const header = document.createElement('div');
    header.className = 'settings-header';

    const backBtn = document.createElement('button');
    backBtn.className = 'cyber-btn settings-back-btn';
    backBtn.innerHTML = '← BACK';
    backBtn.onclick = () => {
      this.hide();
      onBack();
    };
    header.appendChild(backBtn);

    const title = document.createElement('div');
    title.className = 'settings-title';
    title.innerText = 'SETTINGS';
    header.appendChild(title);

    this.panel.appendChild(header);

    // ── Divider ────────────────────────────────────────────────────────────
    const divider = document.createElement('div');
    divider.className = 'settings-divider';
    this.panel.appendChild(divider);

    // ── Theme Section ──────────────────────────────────────────────────────
    const sectionLabel = document.createElement('div');
    sectionLabel.className = 'settings-section-label';
    sectionLabel.innerText = 'VISUAL THEME';
    this.panel.appendChild(sectionLabel);

    const themeGrid = document.createElement('div');
    themeGrid.className = 'theme-grid';
    this.panel.appendChild(themeGrid);

    const renderThemeCards = () => {
      themeGrid.innerHTML = '';
      themeManager.getThemes().forEach(theme => {
        themeGrid.appendChild(
          this.buildThemeCard(theme, themeManager, renderThemeCards)
        );
      });
    };
    renderThemeCards();

    this.container.appendChild(this.panel);

    // Trigger slide-in animation on next frame
    requestAnimationFrame(() => {
      if (this.panel) this.panel.classList.add('settings-panel--open');
    });
  }

  hide(): void {
    if (!this.panel) return;
    const panelRef = this.panel;
    panelRef.classList.remove('settings-panel--open');
    panelRef.classList.add('settings-panel--close');

    const remove = () => {
      if (panelRef.parentElement) {
        panelRef.parentElement.removeChild(panelRef);
      }
    };
    // Primary: wait for CSS transition to finish
    panelRef.addEventListener('transitionend', remove, { once: true });
    // Fallback: remove after transition duration + buffer
    setTimeout(remove, 500);

    this.panel = null;
  }

  private buildThemeCard(
    theme: Theme,
    themeManager: ThemeManager,
    onApplied: () => void,
  ): HTMLElement {
    const isActive = themeManager.getCurrentTheme().id === theme.id;

    const card = document.createElement('div');
    card.className = `theme-card${isActive ? ' theme-card--active' : ''}`;
    card.setAttribute('data-theme-id', theme.id);

    // Color swatch row
    const swatchRow = document.createElement('div');
    swatchRow.className = 'theme-swatch-row';
    theme.previewColors.forEach(color => {
      const swatch = document.createElement('div');
      swatch.className = 'theme-swatch';
      swatch.style.background = color;
      swatch.style.boxShadow = `0 0 8px ${color}88`;
      swatchRow.appendChild(swatch);
    });
    card.appendChild(swatchRow);

    // Theme name
    const name = document.createElement('div');
    name.className = 'theme-card-name';
    name.innerText = theme.name;
    card.appendChild(name);

    // Theme description
    const desc = document.createElement('div');
    desc.className = 'theme-card-desc';
    desc.innerText = theme.description;
    card.appendChild(desc);

    // Active badge
    if (isActive) {
      const badge = document.createElement('div');
      badge.className = 'theme-card-badge';
      badge.innerText = '✓ ACTIVE';
      card.appendChild(badge);
    }

    card.onclick = () => {
      if (!isActive) {
        themeManager.applyTheme(theme.id);
        onApplied();
      }
    };

    return card;
  }
}
