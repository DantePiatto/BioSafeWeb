import { Routes } from '@angular/router';
import { RepartidorComponent } from './repartidor/repartidor';
import { FormRepartidor } from './form-repartidor/form-repartidor';

export const repartidoreRoutes: Routes = [
  {
    path: '',
    component: RepartidorComponent,
  },
  {
    path: ':mode',
    component: FormRepartidor,
  },
//   { path: '**', redirectTo: '' }
];