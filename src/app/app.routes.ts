import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/menu/menu').then(m => m.MenuComponent),
  },
  {
    path: 'game',
    loadComponent: () => import('./features/game/game').then(m => m.GameComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
