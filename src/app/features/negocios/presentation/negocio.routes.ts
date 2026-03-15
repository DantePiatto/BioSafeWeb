import { Routes } from "@angular/router";
import { NegocioComponent } from "./negocio/negocio";
import { FormNegocio } from "./form-negocio/form-negocio";

export const negocioRoutes: Routes = [
  {
    path: '',
    component: NegocioComponent,
  },
  { path: 'asignar-usuario', loadChildren: () => import('../../asignarUsuario/presentation/asignarUsuario.routes').then(m => m.AsignarUsuariosRoutes) },
  { path: 'grupos', loadChildren: () => import('../../grupos/presentation/grupo.routes').then(m => m.grupoRoutes) },
  {
    path: ':mode',
    component: FormNegocio,
  },
];
