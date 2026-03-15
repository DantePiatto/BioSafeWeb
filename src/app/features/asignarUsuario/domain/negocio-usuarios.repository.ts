import { Observable } from 'rxjs';
import { PaginationResults, Response } from '../../../core/models';
import { AsignarUsuarioNegocioRequest, UsuarioNegocioPaginationRequest } from './negocio-usuarios.request';
import { UsuarioAdministradorNegocio, UsuarioAdministradorNegocioListResponse } from './negocio-usuarios.model';

export abstract class NegocioUsuariosRepository {
  abstract getPagination(req: UsuarioNegocioPaginationRequest): Observable<PaginationResults<UsuarioAdministradorNegocio>>;

  abstract asignarUsuariosNegocio(payload: AsignarUsuarioNegocioRequest): Observable<Response<string>>;

  abstract getAllUsuariosNegocio(negocioId: string): Observable<UsuarioAdministradorNegocioListResponse[]>;
}
