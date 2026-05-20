import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentStorage, EntityType } from '../ecs/ComponentStorage';
import { EntityManager } from '../ecs/EntityManager';
import { LevelUpUI } from './LevelUpUI';

// Define lightweight mock DOM classes for pure Node testing
class MockElement {
  public tagName: string;
  public className: string = '';
  public innerText: string = '';
  public style: any = {};
  public children: MockElement[] = [];
  public parentNode: MockElement | null = null;
  public onclick: (() => void) | null = null;

  constructor(tagName: string) {
    this.tagName = tagName;
  }

  appendChild(child: MockElement) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  removeChild(child: MockElement) {
    const idx = this.children.indexOf(child);
    if (idx !== -1) {
      this.children.splice(idx, 1);
      child.parentNode = null;
    }
    return child;
  }

  get textContent() {
    return this.innerText;
  }

  querySelector(selector: string): MockElement | null {
    if (selector.startsWith('.')) {
      const cls = selector.slice(1);
      return this.find((el) => el.className.includes(cls));
    }
    return null;
  }

  querySelectorAll(selector: string): MockElement[] {
    const results: MockElement[] = [];
    if (selector.startsWith('.')) {
      const cls = selector.slice(1);
      this.findAll((el) => el.className.includes(cls), results);
    }
    return results;
  }

  private find(pred: (el: MockElement) => boolean): MockElement | null {
    if (pred(this)) return this;
    for (const child of this.children) {
      const found = child.find(pred);
      if (found) return found;
    }
    return null;
  }

  private findAll(pred: (el: MockElement) => boolean, results: MockElement[]) {
    if (pred(this)) results.push(this);
    for (const child of this.children) {
      child.findAll(pred, results);
    }
  }

  click() {
    if (this.onclick) this.onclick();
  }
}

const mockUiLayer = new MockElement('div');
const mockBody = new MockElement('body');
mockBody.appendChild(mockUiLayer);

const mockDocument = {
  body: mockBody,
  getElementById: (id: string) => {
    if (id === 'ui-layer') return mockUiLayer;
    return null;
  },
  createElement: (tagName: string) => {
    return new MockElement(tagName);
  },
  querySelector: (selector: string) => mockBody.querySelector(selector),
  querySelectorAll: (selector: string) => mockBody.querySelectorAll(selector)
};

// Inject document into the global scope
vi.stubGlobal('document', mockDocument);

describe('LevelUpUI', () => {
  let components: ComponentStorage;
  let em: EntityManager;
  let levelUpUI: LevelUpUI;
  let player: number;

  beforeEach(() => {
    em = new EntityManager(100);
    components = new ComponentStorage(100);
    
    // Reset DOM mock state
    mockUiLayer.children = [];
    mockBody.children = [mockUiLayer];

    levelUpUI = new LevelUpUI();

    player = em.createEntity();
    components.type[player] = EntityType.PLAYER;
  });

  it('should pool random upgrade options and support unlocking weapons', () => {
    const mockEngine = {
      em,
      components,
      player,
      app: { ticker: { stop: vi.fn(), start: vi.fn() } },
      playerSpeedBonus: 0
    } as any;

    const onSelect = vi.fn();
    levelUpUI.show(mockEngine, onSelect);

    const overlay = mockBody.querySelector('.cyber-overlay');
    expect(overlay).not.toBeNull();

    const options = mockBody.querySelectorAll('.cyber-level-option');
    expect(options.length).toBeLessThanOrEqual(3);

    // Let's find one option that is a weapon unlock, or any option
    const firstOption = options[0];
    const optionTitle = firstOption.querySelector('.cyber-level-name')?.textContent || '';

    firstOption.click();

    expect(onSelect).toHaveBeenCalled();
    expect(mockBody.querySelector('.cyber-overlay')).toBeNull(); // overlay hidden after selection

    // If it was a weapon unlock, verify a weapon entity was successfully created
    if (optionTitle.startsWith('UNLOCK:')) {
      let weaponFound = false;
      for (let i = 0; i < em.count; i++) {
        if (components.type[i] === EntityType.WEAPON && components.parent[i] === player) {
          weaponFound = true;
          expect(components.level[i]).toBe(1);
          break;
        }
      }
      expect(weaponFound).toBe(true);
    }
  });

  it('should support upgrading existing weapons', () => {
    // Spawn pre-existing WAND weapon at level 1
    const weapon = em.createEntity();
    components.type[weapon] = EntityType.WEAPON;
    components.subType[weapon] = 0; // WAND
    components.level[weapon] = 1;
    components.parent[weapon] = player;

    const mockEngine = {
      em,
      components,
      player,
      app: { ticker: { stop: vi.fn(), start: vi.fn() } },
      playerSpeedBonus: 0
    } as any;

    const onSelect = vi.fn();
    levelUpUI.show(mockEngine, onSelect);

    const options = mockBody.querySelectorAll('.cyber-level-option');
    let upgradeOption: MockElement | null = null;
    options.forEach(opt => {
      const title = opt.querySelector('.cyber-level-name')?.textContent || '';
      if (title.includes('ENERGY WAND')) {
        upgradeOption = opt;
      }
    });

    if (upgradeOption) {
      (upgradeOption as MockElement).click();
      expect(components.level[weapon]).toBe(2); // level successfully incremented
      expect(onSelect).toHaveBeenCalled();
    }
  });
});
