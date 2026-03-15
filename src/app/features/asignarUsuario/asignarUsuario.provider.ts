import { Provider } from '@angular/core';
import { SucursalUsuariosRepository } from './domain/sucursal-usuarios.repository';
import { SucursalUsuariosHttpService } from './infrastructure/sucursal-usuarios-http.service';
import { NegocioUsuariosRepository } from './domain/negocio-usuarios.repository';
import { NegocioUsuariosHttpService } from './infrastructure/negocio-usuarios-http.service';

export const provideAsignarUsuarios: Provider[] = [
  { provide: SucursalUsuariosRepository, useClass: SucursalUsuariosHttpService },
  { provide: NegocioUsuariosRepository, useClass: NegocioUsuariosHttpService },
];
