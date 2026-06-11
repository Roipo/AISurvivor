export interface Theme {
  id: string;
  name: string;
  description: string;
  canvasBg: string;
  /** 3 representative hex colors for the preview swatch */
  previewColors: [string, string, string];
  /** CSS custom property overrides */
  vars: Record<string, string>;
}

export const THEMES: Theme[] = [
  {
    id: 'cyber',
    name: 'CYBER',
    description: 'Neon circuit grid in the void',
    canvasBg: '#08060f',
    previewColors: ['#00f0ff', '#bd00ff', '#ffb800'],
    vars: {
      '--bg-cyber-dark':       '#08060f',
      '--bg-glass':            'rgba(13, 9, 23, 0.82)',
      '--border-glass':        'rgba(0, 240, 255, 0.15)',
      '--border-glass-hover':  'rgba(0, 240, 255, 0.4)',
      '--color-neon-cyan':     '#00f0ff',
      '--color-neon-purple':   '#bd00ff',
      '--color-neon-gold':     '#ffb800',
      '--color-neon-emerald':  '#00ff66',
      '--color-neon-crimson':  '#ff0055',
      '--glow-cyan':    '0 0 10px rgba(0, 240, 255, 0.35)',
      '--glow-emerald': '0 0 12px rgba(0, 255, 102, 0.4)',
      '--glow-gold':    '0 0 10px rgba(255, 184, 0, 0.35)',
      '--glow-crimson': '0 0 10px rgba(255, 0, 85, 0.35)',
      '--color-primary-rgb':   '0, 240, 255',
      '--color-secondary-rgb': '189, 0, 255',
    },
  },
  {
    id: 'inferno',
    name: 'INFERNO',
    description: 'Hellfire protocols burning through the dark',
    canvasBg: '#0f0400',
    previewColors: ['#ff6b00', '#ff1744', '#ffd700'],
    vars: {
      '--bg-cyber-dark':       '#0f0400',
      '--bg-glass':            'rgba(23, 6, 0, 0.85)',
      '--border-glass':        'rgba(255, 107, 0, 0.15)',
      '--border-glass-hover':  'rgba(255, 107, 0, 0.4)',
      '--color-neon-cyan':     '#ff6b00',
      '--color-neon-purple':   '#ff1744',
      '--color-neon-gold':     '#ffd700',
      '--color-neon-emerald':  '#ff9500',
      '--color-neon-crimson':  '#ff0000',
      '--glow-cyan':    '0 0 10px rgba(255, 107, 0, 0.35)',
      '--glow-emerald': '0 0 12px rgba(255, 149, 0, 0.4)',
      '--glow-gold':    '0 0 10px rgba(255, 215, 0, 0.35)',
      '--glow-crimson': '0 0 10px rgba(255, 0, 0, 0.35)',
      '--color-primary-rgb':   '255, 107, 0',
      '--color-secondary-rgb': '255, 23, 68',
    },
  },
];

const STORAGE_KEY = 'ai-survivor-theme';

export class ThemeManager {
  private currentTheme: Theme;
  private changeCallbacks: Array<(theme: Theme) => void> = [];

  constructor() {
    const savedId = localStorage.getItem(STORAGE_KEY) ?? 'cyber';
    this.currentTheme = THEMES.find(t => t.id === savedId) ?? THEMES[0];
  }

  /** Apply on startup — reads saved preference and pushes CSS vars. */
  init(): void {
    this.applyTheme(this.currentTheme.id);
  }

  applyTheme(themeId: string): void {
    const theme = THEMES.find(t => t.id === themeId);
    if (!theme) return;
    this.currentTheme = theme;
    localStorage.setItem(STORAGE_KEY, themeId);

    const root = document.documentElement;
    for (const [prop, value] of Object.entries(theme.vars)) {
      root.style.setProperty(prop, value);
    }
    root.setAttribute('data-theme', themeId);

    for (const cb of this.changeCallbacks) cb(theme);
  }

  getCurrentTheme(): Theme { return this.currentTheme; }

  getThemes(): Theme[] { return THEMES; }

  /** Register a callback that fires whenever the theme changes (e.g. to update PIXI bg). */
  onThemeChange(cb: (theme: Theme) => void): void {
    this.changeCallbacks.push(cb);
  }
}
