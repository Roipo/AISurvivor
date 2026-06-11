import { REGISTRY } from '../data/Registry';

const TICKS_PER_SECOND = 60;
const TICKS_PER_MINUTE = TICKS_PER_SECOND * 60;

// Half-life: the time at which spawnInterval has halved from max toward min.
// Set to 3 minutes so the real crunch starts around that point.
const HALF_LIFE_TICKS = 3 * TICKS_PER_MINUTE;

export class DifficultySystem {
  private elapsedTicks = 0;

  reset() {
    this.elapsedTicks = 0;
  }

  update(dt: number) {
    this.elapsedTicks += dt;
  }

  /** Minutes elapsed since the mission started (fractional). */
  get elapsedMinutes(): number {
    return this.elapsedTicks / TICKS_PER_MINUTE;
  }

  /**
   * Exponential decay from spawnIntervalMax toward spawnIntervalMin.
   * Formula: max * (min/max)^(t / halfLife), clamped to [min, max].
   */
  get spawnInterval(): number {
    const { spawnIntervalMin: min, spawnIntervalMax: max } = REGISTRY.difficulty;
    const ratio = min / max; // < 1
    const interval = max * Math.pow(ratio, this.elapsedTicks / HALF_LIFE_TICKS);
    return Math.max(min, Math.min(max, interval));
  }

  /**
   * Health and speed multiplier applied to enemies at spawn.
   * Grows linearly: 1.0 at start, +15% per minute.
   */
  get statMultiplier(): number {
    return 1 + REGISTRY.difficulty.statScalePerMinute * this.elapsedMinutes;
  }

  /**
   * Threat level 1–5, stepping up each minute, capped at 5.
   */
  get threatLevel(): number {
    return Math.min(5, Math.floor(this.elapsedMinutes) + 1);
  }

  /**
   * Boss spawn interval (ticks). Halved once swarmSurgeMinute is reached.
   */
  get bossInterval(): number {
    const base = 1800; // 30 s
    return this.elapsedMinutes >= REGISTRY.difficulty.swarmSurgeMinute ? base / 2 : base;
  }
}
