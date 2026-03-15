import { Routes } from '@angular/router';
import { ProductoComponent } from './pages/producto/producto';
import { FormProducto } from './pages/form-producto/form-producto';
import { ModificadoresProducto } from './components/modificadores-producto/modificadores-producto';

export const productosRoutes: Routes = [
  {
    path: '',
    component: ProductoComponent,
  },
  {
    path: ':mode',
    component: FormProducto,
  },
  {
    path: ':idProducto/modificadores',
    component: ModificadoresProducto,
  }
];