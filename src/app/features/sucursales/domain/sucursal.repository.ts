import { Observable } from 'rxjs';
import { PaginationResults, Response } from '../../../core/models';
import { Sucursal, SucursalAdministradorPaginationRequest, SucursalAdministradorResumen, SucursalPaginationRequest } from './sucursal.model';
import { RegisterSucursalRequest, UpdateSucursalRequest } from './sucursal.request';

export abstract class SucursalRepository {
  abstract getPagination(req: SucursalPaginationRequest): Observable<PaginationResults<Sucursal>>;
  abstract getPaginationByAdministrador(req: SucursalAdministradorPaginationRequest): Observable<PaginationResults<SucursalAdministradorResumen>>;
  abstract getAllByRestaurante(restauranteId: string): Observable<Sucursal[]>;
  abstract getByNegocio(negocioId: string): Observable<Sucursal[]>;
  abstract create(payload: RegisterSucursalRequest): Observable<Response<string>>;
  abstract update(payload: UpdateSucursalRequest): Observable<Response<string>>;
  abstract getById(id: string): Observable<Sucursal>;
}
