import { HARDCORE_KEY } from '@/config/hardcore';
import { bus } from '@/core/EventBus';

interface HardcoreData {
  unlocked: boolean;
  active: boolean;
}

/**
 * Hardcore is a small, separate save blob. Keeping it out of the main save
 * means unlocking hardcore can never corrupt a normal run's level progress.
 */
class HardcoreManager {
  unlocked = false;
  active = false;

  constructor() {
    this.load();
  }

  private load(): void {
    try {
      if (typeof localStorage === 'undefined') return;
      const raw = localStorage.getItem(HARDCORE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw) as Partial<HardcoreData>;
      this.unlocked = data.unlocked === true;
      this.active = this.unlocked && data.active === true;
    } catch {
      this.unlocked = false;
      this.active = false;
    }
  }

  private persist(): void {
    try {
      if (typeof localStorage === 'undefined') return;
      const data: HardcoreData = { unlocked: this.unlocked, active: this.active };
      localStorage.setItem(HARDCORE_KEY, JSON.stringify(data));
    } catch {
      // Private mode: hardcore simply will not persist.
    }
    bus.emit('hardcore:changed', { active: this.active });
  }

  unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    this.persist();
  }

  setActive(active: boolean): void {
    if (active && !this.unlocked) return;
    this.active = active;
    this.persist();
  }

  toggle(): void {
    this.setActive(!this.active);
  }

  reset(): void {
    this.unlocked = false;
    this.active = false;
    this.persist();
  }
}

export const hardcore = new HardcoreManager();
