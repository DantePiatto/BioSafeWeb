import { Routes } from '@angular/router';

export const cuponRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./cupon/cupon').then(m => m.CuponComponent)
  },
  {
    path: ':campaniaId/cupones',
    loadComponent: () => import('./lista-cupones/lista-cupones').then(m => m.ListaCuponesComponent)
  },
  {
    path: ':mode/:id',
    loadComponent: () => import('./form-cupon/form-cupon').then(m => m.FormCupon)
  },
  {
    path: ':mode',
    loadComponent: () => import('./form-cupon/form-cupon').then(m => m.FormCupon)
  }
];
