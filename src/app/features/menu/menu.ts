import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-menu',
  template: `
    <div class="menu">
      <div class="menu__bg">
        <div class="menu__grid"></div>
      </div>

      <div class="menu__content">
        <div class="menu__logo">
          <div class="menu__logo-icon">🏢</div>
          <h1 class="menu__title">CUBE<span class="menu__title-accent">WORLD</span></h1>
          <p class="menu__subtitle">Franquia de Prédios</p>
        </div>

        <div class="menu__actions">
          <button class="menu__btn menu__btn--primary" (click)="startGame()">
            <span class="menu__btn-icon">▶️</span>
            <span>Novo Jogo</span>
          </button>

          <div class="menu__info">
            <p>Gerencie sua franquia de prédios.</p>
            <p>Construa andares, cuide dos inquilinos e expanda seu império!</p>
          </div>
        </div>

        <div class="menu__footer">
          <span>Cube World v1.0</span>
          <span>·</span>
          <span>Angular 21</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .menu {
      height: 100vh;
      width: 100vw;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--color-bg-primary);
      position: relative;
      overflow: hidden;
    }

    .menu__bg {
      position: absolute;
      inset: 0;
    }

    .menu__grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(233, 69, 96, 0.05) 1px, transparent 1px),
        linear-gradient(90deg, rgba(233, 69, 96, 0.05) 1px, transparent 1px);
      background-size: 40px 40px;
      animation: grid-scroll 20s linear infinite;
    }

    .menu__content {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 48px;
      padding: 32px;
    }

    .menu__logo {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    .menu__logo-icon {
      font-size: 64px;
      animation: logo-float 3s ease-in-out infinite;
    }

    .menu__title {
      font-size: 48px;
      font-weight: 900;
      color: var(--color-text);
      letter-spacing: 4px;
      margin: 0;
      text-shadow: 0 0 40px rgba(233, 69, 96, 0.3);
    }

    .menu__title-accent {
      color: var(--color-accent-1);
    }

    .menu__subtitle {
      font-size: 14px;
      color: var(--color-text-muted);
      letter-spacing: 8px;
      text-transform: uppercase;
      margin: 0;
    }

    .menu__actions {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
    }

    .menu__btn {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 40px;
      border: none;
      border-radius: 12px;
      font-size: 16px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.3s ease;
      letter-spacing: 1px;
    }

    .menu__btn--primary {
      background: linear-gradient(135deg, var(--color-accent-1), var(--color-accent-2));
      color: white;
      box-shadow: 0 4px 20px rgba(233, 69, 96, 0.3);
    }

    .menu__btn--primary:hover {
      transform: translateY(-2px) scale(1.02);
      box-shadow: 0 8px 30px rgba(233, 69, 96, 0.5);
    }

    .menu__btn-icon {
      font-size: 20px;
    }

    .menu__info {
      text-align: center;
      color: var(--color-text-muted);
      font-size: 13px;
      line-height: 1.6;
      max-width: 320px;
    }

    .menu__info p {
      margin: 0;
    }

    .menu__footer {
      display: flex;
      gap: 8px;
      font-size: 10px;
      color: var(--color-text-muted);
      opacity: 0.5;
    }

    @keyframes logo-float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-8px); }
    }

    @keyframes grid-scroll {
      0% { transform: translate(0, 0); }
      100% { transform: translate(40px, 40px); }
    }

    @media (max-width: 768px) {
      .menu__title {
        font-size: 32px;
      }

      .menu__logo-icon {
        font-size: 48px;
      }
    }
  `],
})
export class MenuComponent {
  private readonly router = inject(Router);

  startGame(): void {
    this.router.navigate(['/game']);
  }
}
