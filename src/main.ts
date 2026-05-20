import './style.css';
import { Engine } from './Engine';

const engine = new Engine();
engine.init().catch(err => {
  console.error('Failed to initialize engine:', err);
});
