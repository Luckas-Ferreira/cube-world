import { Injectable, signal, computed } from '@angular/core';
import {
  Tenant, TenantMood, TenantState, TenantSchedule, TenantAvatar,
  IncomeLevel, RelationshipLevel,
  TENANT_FIRST_NAMES, TENANT_LAST_NAMES, AVATAR_COLORS,
} from '../models/tenant.model';

let tenantIdCounter = 0;

@Injectable({ providedIn: 'root' })
export class TenantStore {
  readonly tenants = signal<Tenant[]>([]);

  readonly allTenants = computed(() => this.tenants());

  readonly totalTenants = computed(() => this.tenants().length);

  readonly averageSatisfaction = computed(() => {
    const t = this.tenants();
    if (t.length === 0) return 0;
    return t.reduce((sum, tenant) => sum + tenant.satisfaction, 0) / t.length;
  });

  readonly happyTenants = computed(() =>
    this.tenants().filter(t =>
      t.mood === TenantMood.HAPPY || t.mood === TenantMood.EXCITED
    ).length
  );

  readonly unhappyTenants = computed(() =>
    this.tenants().filter(t =>
      t.mood === TenantMood.ANGRY || t.mood === TenantMood.SAD
    ).length
  );

  getTenantById(id: string): Tenant | undefined {
    return this.tenants().find(t => t.id === id);
  }

  getTenantsByBuilding(buildingId: string): Tenant[] {
    return this.tenants().filter(t => t.buildingId === buildingId);
  }

  createRandomTenant(floorId: string, buildingId: string, gameDay: number): Tenant {
    const firstName = TENANT_FIRST_NAMES[Math.floor(Math.random() * TENANT_FIRST_NAMES.length)];
    const lastName = TENANT_LAST_NAMES[Math.floor(Math.random() * TENANT_LAST_NAMES.length)];

    const incomeLevel = this.randomIncomeLevel();
    const schedule = this.randomSchedule();

    const tenant: Tenant = {
      id: `tenant-${++tenantIdCounter}`,
      name: `${firstName} ${lastName}`,
      avatar: {
        bodyColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
        eyeStyle: Math.floor(Math.random() * 5),
        accessory: null,
      },
      floorId,
      buildingId,
      mood: TenantMood.NEUTRAL,
      satisfaction: 60 + Math.floor(Math.random() * 30),
      state: TenantState.ARRIVING,
      schedule,
      rentPaymentReliability: incomeLevel === IncomeLevel.HIGH ? 0.95 :
        incomeLevel === IncomeLevel.MEDIUM ? 0.85 : 0.7,
      incomeLevel,
      relationships: {},
      moveInDay: gameDay,
    };

    this.tenants.update(list => [...list, tenant]);
    return tenant;
  }

  updateTenantState(tenantId: string, state: TenantState): void {
    this.tenants.update(list =>
      list.map(t => t.id === tenantId ? { ...t, state } : t)
    );
  }

  updateTenantMood(tenantId: string, mood: TenantMood): void {
    this.tenants.update(list =>
      list.map(t => t.id === tenantId ? { ...t, mood } : t)
    );
  }

  updateSatisfaction(tenantId: string, satisfaction: number): void {
    const clamped = Math.max(0, Math.min(100, satisfaction));

    // Derive mood from satisfaction
    let mood: TenantMood;
    if (clamped >= 80) mood = TenantMood.HAPPY;
    else if (clamped >= 60) mood = TenantMood.NEUTRAL;
    else if (clamped >= 40) mood = TenantMood.ANNOYED;
    else if (clamped >= 20) mood = TenantMood.SAD;
    else mood = TenantMood.ANGRY;

    this.tenants.update(list =>
      list.map(t => t.id === tenantId
        ? { ...t, satisfaction: clamped, mood }
        : t
      )
    );
  }

  improveRelationship(tenantAId: string, tenantBId: string): void {
    this.tenants.update(list =>
      list.map(t => {
        if (t.id === tenantAId || t.id === tenantBId) {
          const otherId = t.id === tenantAId ? tenantBId : tenantAId;
          const current = t.relationships[otherId] || RelationshipLevel.STRANGER;
          const next = this.nextRelationship(current);
          return {
            ...t,
            relationships: { ...t.relationships, [otherId]: next },
          };
        }
        return t;
      })
    );
  }

  worsenRelationship(tenantAId: string, tenantBId: string): void {
    this.tenants.update(list =>
      list.map(t => {
        if (t.id === tenantAId || t.id === tenantBId) {
          const otherId = t.id === tenantAId ? tenantBId : tenantAId;
          return {
            ...t,
            relationships: { ...t.relationships, [otherId]: RelationshipLevel.ENEMY },
          };
        }
        return t;
      })
    );
  }

  removeTenant(tenantId: string): void {
    this.tenants.update(list => list.filter(t => t.id !== tenantId));
  }

  reset(): void {
    this.tenants.set([]);
    tenantIdCounter = 0;
  }

  private nextRelationship(current: RelationshipLevel): RelationshipLevel {
    const progression: RelationshipLevel[] = [
      RelationshipLevel.STRANGER,
      RelationshipLevel.ACQUAINTANCE,
      RelationshipLevel.FRIEND,
      RelationshipLevel.BEST_FRIEND,
    ];
    const idx = progression.indexOf(current);
    if (idx === -1 || idx >= progression.length - 1) return current;
    return progression[idx + 1];
  }

  private randomIncomeLevel(): IncomeLevel {
    const r = Math.random();
    if (r < 0.3) return IncomeLevel.LOW;
    if (r < 0.75) return IncomeLevel.MEDIUM;
    return IncomeLevel.HIGH;
  }

  private randomSchedule(): TenantSchedule {
    return {
      wakeUpHour: 5 + Math.floor(Math.random() * 4),     // 5-8
      workStartHour: 7 + Math.floor(Math.random() * 3),   // 7-9
      workEndHour: 16 + Math.floor(Math.random() * 4),    // 16-19
      sleepHour: 21 + Math.floor(Math.random() * 3),      // 21-23
    };
  }
}
