import { Routes } from '@angular/router';
import { CategoriaComponent } from './categoria/categoria';
import { FormCategoria } from './form-categoria/form-categoria';

export const categoriaRoutes: Routes = [
  {
    path: '',
    component: CategoriaComponent,
  },
  {
    path: ':mode',
    component: FormCategoria,
  },
];
