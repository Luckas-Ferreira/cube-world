import { Injectable, inject } from '@angular/core';
import { GameLoopService } from '../engine/game-loop.service';
import { TimeService } from '../engine/time.service';
import { TenantStore } from '../stores/tenant.store';
import { BuildingStore } from '../stores/building.store';
import { EventService } from './event.service';
import { Tenant, TenantState, TenantMood } from '../models/tenant.model';
import { GameEventType } from '../models/game-event.model';

@Injectable({ providedIn: 'root' })
export class TenantAIService {
  private readonly gameLoop = inject(GameLoopService);
  private readonly timeService = inject(TimeService);
  private readonly tenantStore = inject(TenantStore);
  private readonly buildingStore = inject(BuildingStore);
  private readonly eventService = inject(EventService);

  // Throttle AI updates — not every frame
  private aiAccumulator = 0;
  private readonly AI_UPDATE_INTERVAL = 500; // ms of game time

  private lastProcessedHour = -1;

  constructor() {
    this.gameLoop.onTick$.subscribe(tick => {
      this.aiAccumulator += tick.deltaTime;

      if (this.aiAccumulator >= this.AI_UPDATE_INTERVAL) {
        this.aiAccumulator -= this.AI_UPDATE_INTERVAL;
        this.updateAllTenants();
      }
    });
  }

  private updateAllTenants(): void {
    const tenants = this.tenantStore.allTenants();
    const hour = this.timeService.gameHour();
    const isWeekend = this.timeService.isWeekend();

    for (const tenant of tenants) {
      this.updateTenantState(tenant, hour, isWeekend);
      this.updateTenantSatisfaction(tenant);
      this.checkRandomInteractions(tenant, tenants);
    }

    // Fire new day events
    if (hour === 0 && this.lastProcessedHour !== 0) {
      this.eventService.addEvent(
        GameEventType.NEW_DAY,
        `Dia ${this.timeService.gameDay()} começou!`,
        this.timeService.gameDay(),
      );
    }
    this.lastProcessedHour = hour;
  }

  private updateTenantState(tenant: Tenant, hour: number, isWeekend: boolean): void {
    const schedule = tenant.schedule;
    let newState = tenant.state;

    // Sleeping
    if (hour >= schedule.sleepHour || hour < schedule.wakeUpHour) {
      newState = TenantState.SLEEPING;
    }
    // Working (not on weekends)
    else if (!isWeekend && hour >= schedule.workStartHour && hour < schedule.workEndHour) {
      newState = TenantState.WORKING;
    }
    // Free time
    else {
      // Keep current social states for a bit
      if (tenant.state === TenantState.VISITING_NEIGHBOR ||
          tenant.state === TenantState.SOCIALIZING ||
          tenant.state === TenantState.ARGUING) {
        // 15% chance of ending social activity each tick
        if (Math.random() < 0.15) {
          newState = TenantState.AT_HOME;
        } else {
          return; // Keep current state
        }
      } else {
        newState = TenantState.AT_HOME;
      }
    }

    if (newState !== tenant.state) {
      this.tenantStore.updateTenantState(tenant.id, newState);
    }
  }

  private updateTenantSatisfaction(tenant: Tenant): void {
    let delta = 0;
    const floor = this.buildingStore.getFloor(tenant.floorId);

    // Floor condition affects satisfaction
    if (floor) {
      if (floor.condition < 20) delta -= 0.3;
      else if (floor.condition < 40) delta -= 0.1;
      else if (floor.condition > 80) delta += 0.05;
    }

    // Arguing drops satisfaction
    if (tenant.state === TenantState.ARGUING) delta -= 0.5;

    // Socializing boosts satisfaction
    if (tenant.state === TenantState.SOCIALIZING ||
        tenant.state === TenantState.VISITING_NEIGHBOR) {
      delta += 0.1;
    }

    // Natural drift toward neutral (60)
    if (tenant.satisfaction > 70) delta -= 0.02;
    if (tenant.satisfaction < 50) delta += 0.02;

    if (delta !== 0) {
      this.tenantStore.updateSatisfaction(tenant.id, tenant.satisfaction + delta);
    }
  }

  private checkRandomInteractions(tenant: Tenant, allTenants: Tenant[]): void {
    if (tenant.state !== TenantState.AT_HOME) return;

    // 1.5% chance of visiting neighbor per AI tick
    if (Math.random() < 0.015) {
      const neighbors = allTenants.filter(
        t => t.buildingId === tenant.buildingId
          && t.id !== tenant.id
          && t.state === TenantState.AT_HOME
      );

      if (neighbors.length === 0) return;

      const neighbor = neighbors[Math.floor(Math.random() * neighbors.length)];

      // Set both to visiting/socializing
      this.tenantStore.updateTenantState(tenant.id, TenantState.VISITING_NEIGHBOR);
      this.tenantStore.updateTenantState(neighbor.id, TenantState.SOCIALIZING);

      // Chance of argument depends on mood and relationships
      const isEnemy = tenant.relationships[neighbor.id] === 'enemy';
      const isAngry = tenant.mood === TenantMood.ANGRY || tenant.mood === TenantMood.ANNOYED;
      const argumentChance = isEnemy ? 0.5 : isAngry ? 0.3 : 0.12;

      if (Math.random() < argumentChance) {
        // Argument!
        this.tenantStore.updateTenantState(tenant.id, TenantState.ARGUING);
        this.tenantStore.updateTenantState(neighbor.id, TenantState.ARGUING);
        this.tenantStore.worsenRelationship(tenant.id, neighbor.id);
        this.tenantStore.updateSatisfaction(tenant.id, tenant.satisfaction - 8);
        this.tenantStore.updateSatisfaction(neighbor.id, neighbor.satisfaction - 8);

        this.eventService.addEvent(
          GameEventType.ARGUMENT,
          `${tenant.name} e ${neighbor.name} estão discutindo!`,
          this.timeService.gameDay(),
          { tenantIds: [tenant.id, neighbor.id], buildingId: tenant.buildingId }
        );
      } else {
        // Friendly visit
        this.tenantStore.improveRelationship(tenant.id, neighbor.id);
        this.tenantStore.updateSatisfaction(tenant.id, tenant.satisfaction + 3);
        this.tenantStore.updateSatisfaction(neighbor.id, neighbor.satisfaction + 3);

        // 5% chance to throw a party
        if (Math.random() < 0.05) {
          this.eventService.addEvent(
            GameEventType.PARTY,
            `${tenant.name} está dando uma festa no andar!`,
            this.timeService.gameDay(),
            { tenantIds: [tenant.id, neighbor.id], buildingId: tenant.buildingId }
          );

          // Party boosts all building tenants' mood slightly
          const buildingTenants = allTenants.filter(t => t.buildingId === tenant.buildingId);
          for (const bt of buildingTenants) {
            this.tenantStore.updateSatisfaction(bt.id, bt.satisfaction + 2);
          }
        }
      }
    }

    // Random complaint about maintenance
    if (Math.random() < 0.005) {
      const floor = this.buildingStore.getFloor(tenant.floorId);
      if (floor && floor.condition < 40) {
        this.eventService.addEvent(
          GameEventType.COMPLAINT,
          `${tenant.name} reclamou sobre a condição do andar ${floor.level + 1}!`,
          this.timeService.gameDay(),
          { tenantIds: [tenant.id], buildingId: tenant.buildingId }
        );
        this.tenantStore.updateSatisfaction(tenant.id, tenant.satisfaction - 5);
      }
    }
  }
}
