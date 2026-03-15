import { Routes } from '@angular/router';
import { SucursalComponent } from './sucursal/sucursal';
import { FormSucursal } from './form-sucursal/form-sucursal';

export const sucursalesRoutes: Routes = [
  { path: '', component: SucursalComponent },
  { path: 'asignar-usuario', loadChildren: () => import('../../asignarUsuario/presentation/asignarUsuario.routes').then(m => m.AsignarUsuariosRoutes) },
  { path: ':mode', component: FormSucursal },
];

