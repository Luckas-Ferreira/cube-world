import { Component, input, computed } from '@angular/core';
import { Tenant, TenantMood, TenantState, MOOD_EMOJIS, STATE_LABELS } from '../../../core/models/tenant.model';

@Component({
  selector: 'app-tenant',
  template: `
    <div class="tenant"
         [class]="'tenant tenant--' + tenant().state"
         [attr.data-mood]="tenant().mood"
         [title]="tooltipText()">

      <div class="tenant__cube" [style.background]="tenant().avatar.bodyColor">
        <div class="tenant__face">{{ moodEmoji() }}</div>
        <div class="tenant__body-sides">
          <div class="tenant__side tenant__side--left" [style.background]="darkenColor(tenant().avatar.bodyColor, 20)"></div>
          <div class="tenant__side tenant__side--right" [style.background]="darkenColor(tenant().avatar.bodyColor, 40)"></div>
        </div>
      </div>

      <div class="tenant__status">
        <span class="tenant__name">{{ tenant().name.split(' ')[0] }}</span>
        <span class="tenant__state-icon">{{ stateLabel() }}</span>
      </div>

      <div class="tenant__satisfaction-bar">
        <div class="tenant__satisfaction-fill"
             [style.width.%]="tenant().satisfaction"
             [style.background]="satisfactionColor()">
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tenant {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 4px 8px;
      border-radius: 6px;
      transition: all 0.3s ease;
      min-width: 0;
    }

    .tenant--sleeping {
      opacity: 0.5;
    }

    .tenant--sleeping .tenant__cube {
      animation: sleep-bob 3s ease-in-out infinite;
    }

    .tenant--working {
      opacity: 0.35;
    }

    .tenant--working .tenant__cube {
      transform: scale(0.8);
    }

    .tenant--visiting_neighbor .tenant__cube,
    .tenant--socializing .tenant__cube {
      animation: visit-bounce 0.8s ease-in-out infinite;
    }

    .tenant--arguing .tenant__cube {
      animation: argue-shake 0.2s ease-in-out infinite;
    }

    .tenant--arguing .tenant__face {
      font-size: 16px;
    }

    .tenant--arriving .tenant__cube {
      animation: arrive-slide 0.5s ease-out;
    }

    .tenant__cube {
      width: 32px;
      height: 32px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      flex-shrink: 0;
      box-shadow:
        2px 2px 0 rgba(0,0,0,0.3),
        inset -1px -1px 0 rgba(0,0,0,0.2),
        inset 1px 1px 0 rgba(255,255,255,0.2);
      transition: transform 0.3s ease, background 0.5s ease;
    }

    .tenant__face {
      font-size: 14px;
      z-index: 2;
      line-height: 1;
      filter: drop-shadow(0 1px 1px rgba(0,0,0,0.3));
    }

    .tenant__body-sides {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }

    .tenant__side {
      position: absolute;
      border-radius: 0 0 6px 0;
    }

    .tenant__side--left {
      bottom: -3px;
      left: 0;
      right: 0;
      height: 3px;
      border-radius: 0 0 6px 6px;
    }

    .tenant__side--right {
      top: 0;
      right: -3px;
      bottom: 0;
      width: 3px;
      border-radius: 0 6px 6px 0;
    }

    .tenant__status {
      display: flex;
      flex-direction: column;
      gap: 1px;
      min-width: 0;
      flex: 1;
    }

    .tenant__name {
      font-size: 10px;
      font-weight: 600;
      color: var(--color-text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      line-height: 1.2;
    }

    .tenant__state-icon {
      font-size: 9px;
      color: var(--color-text-muted);
      line-height: 1.2;
    }

    .tenant__satisfaction-bar {
      width: 40px;
      height: 4px;
      background: rgba(255,255,255,0.1);
      border-radius: 2px;
      overflow: hidden;
      flex-shrink: 0;
    }

    .tenant__satisfaction-fill {
      height: 100%;
      border-radius: 2px;
      transition: width 0.5s ease, background 0.5s ease;
    }

    @keyframes sleep-bob {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-2px); }
    }

    @keyframes visit-bounce {
      0%, 100% { transform: translateX(0); }
      50% { transform: translateX(3px); }
    }

    @keyframes argue-shake {
      0%, 100% { transform: translateX(0) rotate(0); }
      25% { transform: translateX(-2px) rotate(-2deg); }
      75% { transform: translateX(2px) rotate(2deg); }
    }

    @keyframes arrive-slide {
      from { transform: translateX(-20px); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `],
})
export class TenantComponent {
  readonly tenant = input.required<Tenant>();

  readonly moodEmoji = computed(() => MOOD_EMOJIS[this.tenant().mood]);

  readonly stateLabel = computed(() => STATE_LABELS[this.tenant().state]);

  readonly satisfactionColor = computed(() => {
    const s = this.tenant().satisfaction;
    if (s > 70) return '#4ade80';
    if (s > 40) return '#fbbf24';
    return '#ef4444';
  });

  readonly tooltipText = computed(() => {
    const t = this.tenant();
    return `${t.name}\nHumor: ${MOOD_EMOJIS[t.mood]} ${t.mood}\nSatisfação: ${Math.round(t.satisfaction)}%\nEstado: ${STATE_LABELS[t.state]}`;
  });

  darkenColor(hex: string, amount: number): string {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.max(0, (num >> 16) - amount);
    const g = Math.max(0, ((num >> 8) & 0xFF) - amount);
    const b = Math.max(0, (num & 0xFF) - amount);
    return `rgb(${r}, ${g}, ${b})`;
  }
}
