// src/app/features/auth/auth.providers.ts
import { Provider } from '@angular/core';
import { ProductoRepository } from './domain/producto.repository';
import { ProductoHttpService } from './infrastructure/producto-http.service';
import { ProductoGrupoRepository } from './domain/producto-grupo.repository';
import { ProductoGrupoHttpService } from './infrastructure/producto-grupo-http.service';

export const provideProducto: Provider[] = [
  { provide: ProductoRepository, useClass: ProductoHttpService },
  { provide: ProductoGrupoRepository, useClass: ProductoGrupoHttpService },

];
