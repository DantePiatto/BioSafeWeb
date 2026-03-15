import { Routes } from '@angular/router';

export const promocionRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./promocion/promocion').then(m => m.PromocionComponent)
  },
  {
    path: ':mode',
    loadComponent: () => import('./form-promocion/form-promocion').then(m => m.FormPromocion)
  }
];
