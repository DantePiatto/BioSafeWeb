import { Provider } from '@angular/core';
import { AdministradorRepository } from './domain/administrador.repository';
import { AdministradorHttpService } from './infrastructure/administrador-http.service';

export const provideAdministrador: Provider[] = [
  { provide: AdministradorRepository, useClass: AdministradorHttpService },
];
