import { Routes } from '@angular/router';
import { AdministradorComponent } from './administrador/administrador';
import { FormAdministrador } from './form-administrador/form-administrador';
import { Estado } from '../../../core/enums/estado-application';

export const administradorRoutes: Routes = [
  { path: '', component: AdministradorComponent },
  { path: 'nuevo', component: FormAdministrador, data: { mode: Estado.register } },
  { path: ':administradorId/editar', component: FormAdministrador, data: { mode: Estado.edit } },
  { path: ':administradorId/ver', component: FormAdministrador, data: { mode: Estado.view } },
];
