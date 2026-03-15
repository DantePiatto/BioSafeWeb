import { Routes } from '@angular/router';

export const pedidosRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pedidos/pedidos').then(m => m.PedidosComponent),
  },
];
