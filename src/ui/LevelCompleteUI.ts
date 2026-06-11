export class LevelCompleteUI {
  private overlay: HTMLElement | null = null;
  private container: HTMLElement;

  constructor() {
    this.container = document.getElementById('ui-layer') || document.body;
  }

  show(
    stats: { timeSurvived: string; kills: number; goldEarned: number },
    onContinue: () => void
  ): void {
    if (this.overlay?.parentElement) {
      this.overlay.parentElement.removeChild(this.overlay);
    }
    
    this.overlay = document.createElement('div');
    this.overlay.className = 'cyber-overlay menu-overlay';
    
    const content = document.createElement('div');
    content.className = 'menu-content';
    
    const title = document.createElement('h2');
    title.innerText = 'STAGE COMPLETE';
    title.className = 'menu-title';
    title.style.color = '#00ffcc'; // Special success color
    content.appendChild(title);

    const statsBox = document.createElement('div');
    statsBox.className = 'stats-box';
    statsBox.style.margin = '2rem 0';
    statsBox.style.textAlign = 'center';
    statsBox.style.fontSize = '1.2rem';
    statsBox.style.lineHeight = '2';
    
    statsBox.innerHTML = `
      <div>TIME SURVIVED: ${stats.timeSurvived}</div>
      <div>ENEMIES DEFEATED: ${stats.kills}</div>
      <div style="color: gold; margin-top: 1rem; font-size: 1.5rem;">GOLD BANKED: +${stats.goldEarned}</div>
    `;
    
    content.appendChild(statsBox);
    
    const continueBtn = document.createElement('button');
    continueBtn.className = 'menu-btn menu-btn--primary';
    continueBtn.innerHTML = '<span class="menu-btn-label">CONTINUE</span>';
    continueBtn.onclick = () => {
      this.hide();
      onContinue();
    };
    content.appendChild(continueBtn);
    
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
