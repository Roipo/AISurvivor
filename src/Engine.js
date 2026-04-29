import * as PIXI from 'pixi.js';
import { EntityManager } from './ecs/EntityManager';
import { ComponentStorage } from './ecs/ComponentStorage';
export class Engine {
    app;
    em;
    components;
    constructor() {
        this.app = new PIXI.Application();
        this.em = new EntityManager(10000);
        this.components = new ComponentStorage(10000);
    }
    async init() {
        await this.app.init({ background: '#1099bb', resizeTo: window });
        document.body.appendChild(this.app.canvas);
        this.app.ticker.add((ticker) => this.update(ticker.deltaTime));
    }
    update(dt) {
        // Systems will go here
    }
}
