import { Provider } from '@angular/core';
import { SucursalRepository } from './domain/sucursal.repository';
import { SucursalHttpService } from './infrastructure/sucursal-http.service';

export const provideSucursal: Provider[] = [
  { provide: SucursalRepository, useClass: SucursalHttpService },
];

