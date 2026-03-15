import { Routes } from '@angular/router';
import { GrupoComponent } from './grupo/grupo';
import { FormGrupo } from './form-grupo/form-grupo';

export const grupoRoutes: Routes = [
  {
    path: '',
    component: GrupoComponent,
  },
  {
    path: ':mode',
    component: FormGrupo,
  },
];
