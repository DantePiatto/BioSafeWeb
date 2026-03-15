import { Observable } from 'rxjs';
import { PaginationResults, Response, SortDir } from '../../../core/models';
import { Administrador } from './administrador.model';
import { ChangeAdministradorPasswordRequest, RegisterAdministradorRequest, ResetAdministradorPasswordRequest, UpdateAdministradorRequest } from './administrador.request';

export abstract class AdministradorRepository {
  abstract getPagination(page: number, pageSize: number, sort?: string, dir?: SortDir, search?: string): Observable<PaginationResults<Administrador>>;
  abstract register(payload: RegisterAdministradorRequest): Observable<Response<string>>;
  abstract update(payload: UpdateAdministradorRequest): Observable<Response<string>>;
  abstract getById(id: string): Observable<Administrador>;
  abstract resetPassword(payload: ResetAdministradorPasswordRequest): Observable<Response<string>>;
  abstract activate(id: string): Observable<Response<string>>;
  abstract deactivate(id: string): Observable<Response<string>>;
  abstract changePassword(payload: ChangeAdministradorPasswordRequest): Observable<Response<string>>;
}
