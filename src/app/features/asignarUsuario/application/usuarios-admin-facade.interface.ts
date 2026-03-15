import { Observable } from 'rxjs';
import { PaginationResults, Response } from '../../../core/models';

export interface IUsuariosAdminFacade<
  TUsuario,                     // tipo del usuario administrador (Sucursal o Negocio)
  TPaginationRequest,           // tipo del request de paginación
  TAsignarRequest,              // tipo del request de asignación
  TListResponse                 // tipo de respuesta para "getAll"
> {
  getPagination(req: TPaginationRequest): Observable<PaginationResults<TUsuario>>;

  asignarUsuariosSucursal(payload: TAsignarRequest): Observable<Response<string>>;

  getAllUsuariosSucursalBySucursalId(id: string): Observable<TListResponse[]>;
}
