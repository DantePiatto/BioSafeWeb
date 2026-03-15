import { Provider } from '@angular/core';
import { CategoriaRepository } from './domain/categoria.repository';
import { CategoriaHttpService } from './infrastructure/categoria-http.service';

export const provideCategoria: Provider[] = [
  { provide: CategoriaRepository, useClass: CategoriaHttpService },
];
