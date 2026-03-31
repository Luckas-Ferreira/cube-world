import { Component, input, computed } from '@angular/core';
import { Floor } from '../../../core/models/floor.model';
import { Tenant, TenantState, TenantMood, MOOD_EMOJIS } from '../../../core/models/tenant.model';

@Component({
  selector: 'app-floor',
  template: `
    <div class="room"
         [class.room--empty]="!tenant()"
         [class.room--night]="isNight()"
         [class.room--damaged]="floor().condition < 30"
         [title]="'Andar ' + (floor().level + 1) + ' | Condição: ' + Math.round(floor().condition) + '%'">

      <!-- Room interior -->
      <div class="room__interior">
        <!-- Wall area -->
        <div class="room__wall">
          <!-- Window -->
          <div class="room__window">
            <div class="room__window-glass"
                 [class.room__window-glass--night]="isNight()"></div>
            <div class="room__window-crossbar-h"></div>
            <div class="room__window-crossbar-v"></div>
          </div>

          <!-- Picture frame -->
          <div class="room__picture"></div>

          <!-- Clock on wall -->
          <div class="room__clock">
            <div class="room__clock-hand"></div>
          </div>

          <!-- Shelf with books -->
          <div class="room__shelf">
            <div class="room__shelf-book" style="height:8px;background:#e94560"></div>
            <div class="room__shelf-book" style="height:10px;background:#4a9eff"></div>
            <div class="room__shelf-book" style="height:7px;background:#4ade80"></div>
            <div class="room__shelf-book" style="height:9px;background:#fbbf24"></div>
            <div class="room__shelf-book" style="height:6px;background:#bb86fc"></div>
          </div>
        </div>

        <!-- Floor surface with furniture -->
        <div class="room__floor-surface">
          <!-- Bed -->
          <div class="room__bed"
               [class.room__bed--occupied]="tenantState() === 'sleeping'">
            <div class="room__bed-frame"></div>
            <div class="room__bed-pillow"></div>
            <div class="room__bed-blanket"></div>
          </div>

          <!-- Desk with PC -->
          <div class="room__desk">
            <div class="room__desk-surface"></div>
            <div class="room__desk-legs"></div>
            <div class="room__monitor">
              <div class="room__monitor-screen"
                   [class.room__monitor-screen--on]="tenantState() === 'at_home'"></div>
              <div class="room__monitor-stand"></div>
            </div>
            <div class="room__chair"
                 [class.room__chair--occupied]="tenantState() === 'at_home'">
              <div class="room__chair-back"></div>
            </div>
          </div>

          <!-- Plant -->
          <div class="room__plant">
            <div class="room__plant-leaves"></div>
            <div class="room__plant-pot"></div>
          </div>

          <!-- TV area -->
          <div class="room__tv-area">
            <div class="room__tv-stand"></div>
            <div class="room__tv"
                 [class.room__tv--on]="tenantState() === 'at_home' || tenantState() === 'socializing'">
              <div class="room__tv-screen"></div>
            </div>
            <div class="room__couch"></div>
          </div>

          <!-- Mini kitchen -->
          <div class="room__kitchen">
            <div class="room__fridge">
              <div class="room__fridge-handle"></div>
            </div>
            <div class="room__counter">
              <div class="room__counter-top"></div>
            </div>
          </div>

          <!-- Door -->
          <div class="room__door"
               [class.room__door--open]="tenantState() === 'visiting_neighbor' || tenantState() === 'socializing' || tenantState() === 'arriving' || tenantState() === 'leaving'">
            <div class="room__door-handle"></div>
          </div>

          <!-- NPC (cube person) -->
          @if (tenant(); as t) {
            <div class="room__npc"
                 [class]="'room__npc room__npc--' + t.state"
                 [style.background]="t.avatar.bodyColor"
                 [title]="t.name + ' - ' + stateLabel()">
              <div class="room__npc-eyes">
                <div class="room__npc-eye"></div>
                <div class="room__npc-eye"></div>
              </div>
              <div class="room__npc-face">{{ moodEmoji() }}</div>
            </div>

            <!-- ZZZ for sleeping -->
            @if (t.state === 'sleeping') {
              <div class="room__zzz">
                <span>z</span><span>Z</span><span>z</span>
              </div>
            }

            <!-- Activity indicator -->
            @if (t.state === 'at_home') {
              <div class="room__activity-sparkle">✨</div>
            }

            <!-- Speech bubble for socializing/arguing -->
            @if (t.state === 'arguing') {
              <div class="room__speech room__speech--angry">💢</div>
            }
            @if (t.state === 'socializing' || t.state === 'visiting_neighbor') {
              <div class="room__speech">💬</div>
            }
          }
        </div>
      </div>

      <!-- Floor number badge -->
      <div class="room__badge">{{ floor().level + 1 }}</div>

      <!-- Condition bar -->
      <div class="room__condition-line" [style.width.%]="floor().condition"
           [style.background]="conditionColor()"></div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .room {
      width: 100%;
      height: 90px;
      position: relative;
      overflow: hidden;
      transition: all 0.3s ease;
      animation: room-build 0.4s ease-out backwards;
    }

    .room--damaged {
      box-shadow: inset 0 0 8px rgba(239, 68, 68, 0.3);
    }

    .room--damaged::after {
      content: '⚠';
      position: absolute;
      top: 4px;
      right: 18px;
      font-size: 10px;
      animation: pulse 1.5s ease-in-out infinite;
      z-index: 10;
    }

    .room__interior {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    /* Wall area - top portion */
    .room__wall {
      flex: 0 0 38px;
      background: linear-gradient(180deg, #c4b29a 0%, #b8a68e 60%, #a89a82 100%);
      position: relative;
      border-bottom: 3px solid #8a7d6d;
    }

    .room--night .room__wall {
      background: linear-gradient(180deg, #4a4538 0%, #3e3a30 100%);
      border-bottom-color: #332f28;
    }

    /* Window */
    .room__window {
      position: absolute;
      top: 5px;
      left: 14px;
      width: 26px;
      height: 26px;
      border: 3px solid #7a6d5d;
      border-radius: 2px;
      overflow: hidden;
    }

    .room__window-glass {
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #87CEEB 0%, #5DADE2 50%, #AED6F1 100%);
      box-shadow: inset 0 0 6px rgba(255,255,255,0.4);
    }

    .room__window-glass--night {
      background: linear-gradient(135deg, #0a0a2a 0%, #1a1a3a 50%, #0a1020 100%);
      box-shadow: inset 0 0 8px rgba(100, 100, 200, 0.15);
    }

    .room__window-crossbar-h {
      position: absolute;
      top: 50%;
      left: 0;
      right: 0;
      height: 2px;
      background: #7a6d5d;
      transform: translateY(-1px);
    }

    .room__window-crossbar-v {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 50%;
      width: 2px;
      background: #7a6d5d;
      transform: translateX(-1px);
    }

    /* Picture on wall */
    .room__picture {
      position: absolute;
      top: 6px;
      left: 52px;
      width: 16px;
      height: 12px;
      background: linear-gradient(135deg, #e94560, #ff8a65);
      border: 2px solid #8a7d6d;
      border-radius: 1px;
      box-shadow: 1px 1px 2px rgba(0,0,0,0.2);
    }

    /* Clock */
    .room__clock {
      position: absolute;
      top: 8px;
      right: 50px;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      border: 2px solid #7a6d5d;
      background: #f5f0e8;
    }

    .room__clock-hand {
      position: absolute;
      bottom: 50%;
      left: 50%;
      width: 1px;
      height: 4px;
      background: #333;
      transform-origin: bottom center;
      animation: clock-tick 6s linear infinite;
    }

    /* Shelf */
    .room__shelf {
      position: absolute;
      top: 6px;
      right: 12px;
      display: flex;
      align-items: flex-end;
      gap: 1px;
      padding: 0 2px;
      border-bottom: 2px solid #8B7355;
    }

    .room__shelf-book {
      width: 4px;
      border-radius: 1px 1px 0 0;
    }

    /* Floor surface */
    .room__floor-surface {
      flex: 1;
      background: linear-gradient(180deg, #6b5b4a 0%, #5a4d3e 100%);
      position: relative;
      border-top: 1px solid #7a6a58;
    }

    .room--night .room__floor-surface {
      background: linear-gradient(180deg, #3a3228 0%, #2e2820 100%);
    }

    /* ===== FURNITURE ===== */

    /* Bed */
    .room__bed {
      position: absolute;
      bottom: 3px;
      left: 6px;
      width: 34px;
      height: 22px;
    }

    .room__bed-frame {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, #7a5a3a, #6a4d30);
      border-radius: 3px;
      border: 1px solid #8a6a4a;
    }

    .room__bed-pillow {
      position: absolute;
      top: 3px;
      left: 3px;
      width: 12px;
      height: 7px;
      background: linear-gradient(135deg, #fff, #f0ead6);
      border-radius: 2px;
      border: 1px solid #ddd;
    }

    .room__bed-blanket {
      position: absolute;
      bottom: 2px;
      left: 2px;
      right: 2px;
      height: 11px;
      background: linear-gradient(90deg, #4a9eff, #3a89df);
      border-radius: 0 0 2px 2px;
      border: 1px solid #3a80d0;
    }

    .room__bed--occupied .room__bed-blanket {
      background: linear-gradient(90deg, #6ab4ff, #5aa4ef);
      height: 14px;
      box-shadow: 0 0 4px rgba(106,180,255,0.3);
    }

    /* Desk */
    .room__desk {
      position: absolute;
      bottom: 3px;
      left: 55px;
      width: 36px;
      height: 28px;
    }

    .room__desk-surface {
      position: absolute;
      bottom: 12px;
      width: 100%;
      height: 3px;
      background: linear-gradient(90deg, #a08060, #8B7355);
      border-radius: 1px;
      box-shadow: 0 1px 2px rgba(0,0,0,0.3);
    }

    .room__desk-legs {
      position: absolute;
      bottom: 0;
      left: 3px;
      width: 30px;
      height: 12px;
      border-left: 3px solid #8B7355;
      border-right: 3px solid #8B7355;
    }

    .room__monitor {
      position: absolute;
      bottom: 16px;
      left: 8px;
      width: 18px;
      height: 13px;
      background: #1a1a24;
      border: 2px solid #333;
      border-radius: 2px;
    }

    .room__monitor-screen {
      width: 100%;
      height: 100%;
      background: #0a0a12;
      border-radius: 1px;
    }

    .room__monitor-screen--on {
      background: linear-gradient(135deg, #1a3a6a, #2a5a9a);
      box-shadow: 0 0 6px rgba(74, 158, 255, 0.5);
      animation: screen-glow 3s ease-in-out infinite;
    }

    .room__monitor-stand {
      position: absolute;
      bottom: -4px;
      left: 50%;
      transform: translateX(-50%);
      width: 6px;
      height: 4px;
      background: #333;
      border-radius: 0 0 1px 1px;
    }

    .room__chair {
      position: absolute;
      bottom: 0;
      left: 4px;
      width: 14px;
      height: 16px;
      background: #4a4a5e;
      border-radius: 3px 3px 1px 1px;
      border: 1px solid #5a5a6e;
    }

    .room__chair-back {
      position: absolute;
      top: -4px;
      left: 1px;
      right: 1px;
      height: 6px;
      background: #5a5a6e;
      border-radius: 3px 3px 0 0;
    }

    /* Plant */
    .room__plant {
      position: absolute;
      bottom: 3px;
      left: 97px;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .room__plant-pot {
      width: 10px;
      height: 9px;
      background: linear-gradient(180deg, #d4651e, #b85518);
      border-radius: 0 0 3px 3px;
      border: 1px solid #a04a14;
    }

    .room__plant-leaves {
      width: 18px;
      height: 14px;
      background: radial-gradient(ellipse, #4ade80, #22c55e, #16a34a);
      border-radius: 50%;
      box-shadow: 0 0 4px rgba(74,222,128,0.3);
      animation: plant-sway 4s ease-in-out infinite;
    }

    /* TV area */
    .room__tv-area {
      position: absolute;
      bottom: 3px;
      left: 115px;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .room__tv-stand {
      width: 24px;
      height: 10px;
      background: linear-gradient(180deg, #5a4d3e, #4a3d2e);
      border-radius: 2px;
      border: 1px solid #6a5d4e;
    }

    .room__tv {
      width: 22px;
      height: 14px;
      background: #111;
      border: 2px solid #222;
      border-radius: 2px;
      margin-bottom: -2px;
      z-index: 1;
    }

    .room__tv--on {
      border-color: #333;
    }

    .room__tv--on .room__tv-screen {
      background: linear-gradient(135deg, #5a3aaa, #7a4aca, #4a2a8a);
      box-shadow: 0 0 8px rgba(136, 98, 232, 0.6);
      animation: tv-flicker 5s ease-in-out infinite;
    }

    .room__tv-screen {
      width: 100%;
      height: 100%;
      background: #080810;
      border-radius: 1px;
    }

    .room__couch {
      width: 28px;
      height: 10px;
      background: linear-gradient(180deg, #8a6a4a, #7a5a3a);
      border-radius: 4px 4px 2px 2px;
      border: 1px solid #9a7a5a;
      margin-top: 2px;
    }

    /* Kitchen */
    .room__kitchen {
      position: absolute;
      bottom: 3px;
      right: 18px;
      display: flex;
      align-items: flex-end;
      gap: 2px;
    }

    .room__fridge {
      width: 12px;
      height: 26px;
      background: linear-gradient(180deg, #e0e0e0, #c0c0c0);
      border-radius: 2px;
      border: 1px solid #aaa;
      position: relative;
    }

    .room__fridge-handle {
      position: absolute;
      top: 8px;
      right: 2px;
      width: 2px;
      height: 6px;
      background: #888;
      border-radius: 1px;
    }

    .room__counter {
      width: 16px;
      height: 14px;
      background: linear-gradient(180deg, #6a5a4a, #5a4a3a);
      border-radius: 1px;
      border: 1px solid #7a6a5a;
      position: relative;
    }

    .room__counter-top {
      position: absolute;
      top: -1px;
      left: -1px;
      right: -1px;
      height: 3px;
      background: #999;
      border-radius: 1px 1px 0 0;
    }

    /* Door */
    .room__door {
      position: absolute;
      right: 0;
      bottom: 0;
      width: 16px;
      height: 34px;
      background: linear-gradient(180deg, #7a6a55, #6a5a45);
      border: 2px solid #8a7a65;
      border-bottom: none;
      border-right: none;
      border-radius: 4px 0 0 0;
      transition: all 0.3s ease;
    }

    .room__door--open {
      background: linear-gradient(180deg, #3a3020, #2a2018);
      box-shadow: inset 0 0 6px rgba(0,0,0,0.6);
      width: 12px;
    }

    .room__door-handle {
      position: absolute;
      top: 50%;
      left: 3px;
      width: 4px;
      height: 4px;
      background: #d4a04a;
      border-radius: 50%;
      box-shadow: 0 0 2px rgba(212,160,74,0.5);
    }

    /* ===== NPC ===== */
    .room__npc {
      position: absolute;
      width: 20px;
      height: 20px;
      border-radius: 5px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 5;
      box-shadow:
        2px 2px 0 rgba(0,0,0,0.3),
        inset -2px -2px 0 rgba(0,0,0,0.15),
        inset 2px 2px 0 rgba(255,255,255,0.2);
      transition: left 0.8s ease, bottom 0.8s ease;
    }

    .room__npc-eyes {
      display: flex;
      gap: 3px;
      margin-top: 2px;
    }

    .room__npc-eye {
      width: 3px;
      height: 3px;
      background: #fff;
      border-radius: 50%;
      box-shadow: 0 0 2px rgba(255,255,255,0.8);
    }

    .room__npc-face {
      font-size: 8px;
      line-height: 1;
      margin-top: -1px;
    }

    /* NPC positions per state */
    .room__npc--sleeping {
      bottom: 8px;
      left: 12px;
      transform: rotate(-10deg);
      opacity: 0.85;
    }

    .room__npc--sleeping .room__npc-eye {
      height: 1px;
    }

    .room__npc--at_home {
      bottom: 18px;
      left: 60px;
      animation: npc-idle 2s ease-in-out infinite;
    }

    .room__npc--working {
      bottom: -10px;
      left: 50%;
      opacity: 0;
      transform: scale(0.5);
      pointer-events: none;
    }

    .room__npc--visiting_neighbor,
    .room__npc--leaving {
      bottom: 6px;
      right: 2px;
      left: auto;
      animation: npc-walk 0.6s ease-in-out infinite;
    }

    .room__npc--socializing {
      bottom: 6px;
      left: 120px;
      animation: npc-bounce 0.8s ease-in-out infinite;
    }

    .room__npc--arguing {
      bottom: 6px;
      left: 110px;
      animation: npc-argue 0.25s ease-in-out infinite;
    }

    .room__npc--arriving {
      bottom: 6px;
      right: 5px;
      left: auto;
      animation: npc-arrive 0.8s ease-out;
    }

    /* ZZZ */
    .room__zzz {
      position: absolute;
      bottom: 30px;
      left: 30px;
      display: flex;
      gap: 2px;
      z-index: 6;
    }

    .room__zzz span {
      font-size: 8px;
      color: rgba(150, 180, 255, 0.9);
      font-weight: 700;
      animation: zzz-float 2s ease-in-out infinite;
    }

    .room__zzz span:nth-child(1) { animation-delay: 0s; font-size: 7px; }
    .room__zzz span:nth-child(2) { animation-delay: 0.4s; font-size: 10px; }
    .room__zzz span:nth-child(3) { animation-delay: 0.8s; font-size: 8px; }

    /* Activity sparkle */
    .room__activity-sparkle {
      position: absolute;
      bottom: 36px;
      left: 68px;
      font-size: 10px;
      animation: sparkle 1.5s ease-in-out infinite;
      z-index: 6;
    }

    /* Speech bubble */
    .room__speech {
      position: absolute;
      bottom: 28px;
      left: 128px;
      font-size: 14px;
      background: rgba(255,255,255,0.15);
      padding: 2px 5px;
      border-radius: 8px;
      animation: speech-pop 0.3s ease-out;
      z-index: 6;
      backdrop-filter: blur(2px);
    }

    .room__speech--angry {
      animation: speech-shake 0.3s ease-in-out infinite;
    }

    /* Floor badge */
    .room__badge {
      position: absolute;
      top: 3px;
      right: 3px;
      width: 16px;
      height: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 8px;
      font-weight: 700;
      color: rgba(255,255,255,0.7);
      background: rgba(0,0,0,0.4);
      border-radius: 4px;
      z-index: 8;
      backdrop-filter: blur(2px);
    }

    /* Condition bar */
    .room__condition-line {
      position: absolute;
      bottom: 0;
      left: 0;
      height: 2px;
      transition: width 1s ease, background 1s ease;
      z-index: 8;
      border-radius: 0 1px 1px 0;
    }

    /* ===== ANIMATIONS ===== */
    @keyframes room-build {
      from { transform: scaleY(0); opacity: 0; transform-origin: bottom; }
      to { transform: scaleY(1); opacity: 1; }
    }

    @keyframes npc-idle {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-3px); }
    }

    @keyframes npc-walk {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(3px); }
      50% { transform: translateX(0); }
      75% { transform: translateX(-3px); }
    }

    @keyframes npc-bounce {
      0%, 100% { transform: translateY(0) scale(1); }
      50% { transform: translateY(-5px) scale(1.05); }
    }

    @keyframes npc-argue {
      0%, 100% { transform: translateX(0) rotate(0); }
      25% { transform: translateX(-3px) rotate(-8deg); }
      75% { transform: translateX(3px) rotate(8deg); }
    }

    @keyframes npc-arrive {
      from { transform: translateX(40px); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }

    @keyframes zzz-float {
      0%, 100% { transform: translateY(0); opacity: 0.4; }
      50% { transform: translateY(-8px); opacity: 1; }
    }

    @keyframes sparkle {
      0%, 100% { opacity: 0.3; transform: scale(0.8); }
      50% { opacity: 1; transform: scale(1.2); }
    }

    @keyframes speech-pop {
      from { transform: scale(0); }
      to { transform: scale(1); }
    }

    @keyframes speech-shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-2px); }
      75% { transform: translateX(2px); }
    }

    @keyframes screen-glow {
      0%, 100% { box-shadow: 0 0 6px rgba(74, 158, 255, 0.5); }
      50% { box-shadow: 0 0 10px rgba(74, 158, 255, 0.8); }
    }

    @keyframes tv-flicker {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.9; }
    }

    @keyframes plant-sway {
      0%, 100% { transform: rotate(0deg); }
      25% { transform: rotate(2deg); }
      75% { transform: rotate(-2deg); }
    }

    @keyframes clock-tick {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.3); opacity: 0.6; }
    }

    /* Empty room */
    .room--empty .room__floor-surface { opacity: 0.4; }
    .room--empty .room__wall { opacity: 0.6; }
  `],
})
export class FloorComponent {
  readonly floor = input.required<Floor>();
  readonly tenant = input<Tenant | null>(null);
  readonly isNight = input(false);

  protected readonly Math = Math;

  readonly tenantState = computed(() => this.tenant()?.state ?? 'at_home');

  readonly moodEmoji = computed(() => {
    const t = this.tenant();
    if (!t) return '';
    return MOOD_EMOJIS[t.mood];
  });

  readonly stateLabel = computed(() => {
    const t = this.tenant();
    if (!t) return '';
    const labels: Record<string, string> = {
      sleeping: 'Dormindo', at_home: 'Em Casa', working: 'Trabalhando',
      visiting_neighbor: 'Visitando', arguing: 'Discutindo', leaving: 'Saindo',
      arriving: 'Chegando', socializing: 'Socializando',
    };
    return labels[t.state] || t.state;
  });

  readonly conditionColor = computed(() => {
    const c = this.floor().condition;
    if (c > 70) return '#4ade80';
    if (c > 40) return '#fbbf24';
    return '#ef4444';
  });
}
