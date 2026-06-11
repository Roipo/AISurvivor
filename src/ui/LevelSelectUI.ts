import { GlobalState } from '../state/GlobalState';
import { ThemeManager } from './ThemeManager';
import { REGISTRY } from '../data/Registry';

export class LevelSelectUI {
  private overlay: HTMLElement | null = null;
  private container: HTMLElement;

  constructor() {
    this.container = document.getElementById('ui-layer') || document.body;
  }

  show(
    globalState: GlobalState,
    themeManager: ThemeManager,
    onLevelSelected: (levelId: string) => void,
    onBack: () => void
  ): void {
    if (this.overlay?.parentElement) {
      this.overlay.parentElement.removeChild(this.overlay);
    }
    
    this.overlay = document.createElement('div');
    this.overlay.className = 'cyber-overlay menu-overlay';
    
    const content = document.createElement('div');
    content.className = 'menu-content';
    
    const title = document.createElement('h2');
    title.innerText = 'SELECT STAGE';
    title.className = 'menu-title';
    content.appendChild(title);

    const levelList = document.createElement('div');
    levelList.className = 'level-list';
    
    const maxIndex = globalState.getMaxUnlockedLevelIndex();
    const levels = Object.values(REGISTRY.levels);
    
    levels.forEach((level, index) => {
      const btn = document.createElement('button');
      const isUnlocked = index <= maxIndex;
      
      btn.className = `menu-btn ${isUnlocked ? 'menu-btn--primary' : 'menu-btn--disabled'}`;
      btn.disabled = !isUnlocked;
      
      const labelEl = document.createElement('span');
      labelEl.className = 'menu-btn-label';
      labelEl.innerText = `STAGE ${index + 1}: ${level.name}`;
      
      const subEl = document.createElement('span');
      subEl.className = 'menu-btn-sub';
      
      if (!isUnlocked) {
        subEl.innerText = 'LOCKED';
      } else {
        if (level.completionTarget.type === 'TIME') {
          subEl.innerText = `SURVIVE FOR ${level.completionTarget.minutes} MIN`;
        } else if (level.completionTarget.type === 'SCORE') {
          subEl.innerText = `REACH SCORE: ${level.completionTarget.amount}`;
        }
      }
      
      btn.appendChild(labelEl);
      btn.appendChild(subEl);
      
      btn.onclick = () => {
        if (isUnlocked) {
          this.hide();
          onLevelSelected(level.id);
        }
      };
      
      levelList.appendChild(btn);
    });
    
    content.appendChild(levelList);
    
    const backBtn = document.createElement('button');
    backBtn.className = 'menu-btn';
    backBtn.innerHTML = '<span class="menu-btn-label">BACK</span>';
    backBtn.onclick = () => {
      this.hide();
      onBack();
    };
    content.appendChild(backBtn);
    
    this.overlay.appendChild(content);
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
}
