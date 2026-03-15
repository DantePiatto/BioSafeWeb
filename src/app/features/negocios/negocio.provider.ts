import { Provider } from '@angular/core';
import { NegocioRepository } from './domain/negocio.repository';
import { NegocioHttpService } from './infrastructure/negocio-http.service';

export const provideNegocio: Provider[] = [
  { provide: NegocioRepository, useClass: NegocioHttpService },
];
