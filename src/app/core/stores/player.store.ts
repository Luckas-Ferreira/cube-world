import { Injectable, signal, computed } from '@angular/core';
import { PlayerStats } from '../models/economy.model';

@Injectable({ providedIn: 'root' })
export class PlayerStore {
  readonly money = signal(100_000); // Starting money
  readonly stats = signal<PlayerStats>({
    totalRentCollected: 0,
    totalBuildingsBuilt: 0,
    totalFloorsBuilt: 0,
    totalTenantsServed: 0,
    daysSurvived: 0,
  });

  readonly formattedMoney = computed(() => {
    const m = this.money();
    if (m >= 1_000_000) return `$${(m / 1_000_000).toFixed(1)}M`;
    if (m >= 1_000) return `$${(m / 1_000).toFixed(1)}K`;
    return `$${m.toFixed(0)}`;
  });

  addMoney(amount: number): void {
    this.money.update(m => m + amount);
  }

  subtractMoney(amount: number): boolean {
    if (this.money() < amount) return false;
    this.money.update(m => m - amount);
    return true;
  }

  canAfford(amount: number): boolean {
    return this.money() >= amount;
  }

  updateStat<K extends keyof PlayerStats>(key: K, value: PlayerStats[K]): void {
    this.stats.update(s => ({ ...s, [key]: value }));
  }

  incrementStat<K extends keyof PlayerStats>(key: K, delta: number = 1): void {
    this.stats.update(s => ({ ...s, [key]: (s[key] as number) + delta }));
  }

  reset(): void {
    this.money.set(100_000);
    this.stats.set({
      totalRentCollected: 0,
      totalBuildingsBuilt: 0,
      totalFloorsBuilt: 0,
      totalTenantsServed: 0,
      daysSurvived: 0,
    });
  }
}
