import { Routes } from '@angular/router';
import { ClienteComponent } from './cliente/cliente';
// import { FormCliente } from './form-cliente/form-cliente';
// 
export const clientesRoutes: Routes = [
  {
    path: '',
    component: ClienteComponent,
  },
  // {
  //   path: ':mode',
  //   component: FormCliente,
  // },
//   { path: '**', redirectTo: '' }
];