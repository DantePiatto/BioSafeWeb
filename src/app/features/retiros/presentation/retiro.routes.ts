import { Routes } from '@angular/router';
import { RetirosComponent } from './retiros/retiros';
import { RetiroDetalleComponent } from './retiro-detalle/retiro-detalle';

export const retirosRoutes: Routes = [
  {
    path: '',
    component: RetirosComponent,
  },
  {
    path: ':id',
    component: RetiroDetalleComponent,
  },
];
