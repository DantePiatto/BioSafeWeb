import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { AdministradorRepository } from '../domain/administrador.repository';
import { Administrador } from '../domain/administrador.model';
import { PaginationResults, Response, SortDir } from '../../../core/models';
import { ChangeAdministradorPasswordRequest, RegisterAdministradorRequest, ResetAdministradorPasswordRequest, UpdateAdministradorRequest } from '../domain/administrador.request';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AdministradorHttpService extends AdministradorRepository {
  private http = inject(HttpClient);
  private readonly API_URL = environment.API_URL + '/api/v1/administrador';

  getPagination(page: number, pageSize: number, sort?: string, dir: SortDir = 'asc', search?: string): Observable<PaginationResults<Administrador>> {
    let params = new HttpParams()
      .set('PageNumber', page.toString())
      .set('PageSize', pageSize.toString());
    if (sort) params = params.set('OrderBy', sort);
    if (dir) params = params.set('OrderAsc', String(dir === 'asc'));
    if (search) params = params.set('Search', search);

    return this.http.get<Response<any>>(this.API_URL + '/get-pagination-administrador', { params }).pipe(
      map(resp => {
        const payload = resp.payload ?? {};
        const results: Administrador[] = payload.results ?? payload.items ?? [];
        const totalItems = payload.totalItems ?? payload.totalNumberOfRecords ?? results.length;
        const totalPages = payload.totalPages ?? payload.totalNumberOfPages ?? Math.max(1, Math.ceil(totalItems / Math.max(1, pageSize)));
        return {
          pageNumber: payload.pageNumber ?? payload.currentPage ?? page,
          pageSize: payload.pageSize ?? pageSize,
          totalNumberOfPages: totalPages,
          totalNumberOfRecords: totalItems,
          totalItems,
          totalPages,
          results,
        } as PaginationResults<Administrador>;
      })
    );
  }

  register(payload: RegisterAdministradorRequest): Observable<Response<string>> {
    return this.http.post<Response<string>>(this.API_URL + '/register', payload);
  }

  update(payload: UpdateAdministradorRequest): Observable<Response<string>> {
    return this.http.put<Response<string>>(this.API_URL + '/update', payload);
  }

  getById(id: string): Observable<Administrador> {
    return this.http.get<Response<Partial<Administrador>>>(this.API_URL + `/get-by-id/${id}`).pipe(
      map(resp => {
        const payload: any = resp.payload ?? {};
        return {
          id: payload.id,
          nombres: payload.nombres,
          apellidos: payload.apellidos,
          correo: payload.correo,
          celular: payload.telefono ?? payload.celular ?? null,
          telefono: payload.telefono ?? payload.celular ?? null,
          dni: payload.dni,
          rol: payload.rol,
          sexo: payload.sexo,
        } as Administrador;
      })
    );
  }

  resetPassword(payload: ResetAdministradorPasswordRequest): Observable<Response<string>> {
    return this.http.post<Response<string>>(this.API_URL + '/reset-password', payload);
  }

  activate(id: string): Observable<Response<string>> {
    return this.http.post<Response<string>>(this.API_URL + `/activate/${id}`, {});
  }

  deactivate(id: string): Observable<Response<string>> {
    return this.http.post<Response<string>>(this.API_URL + `/deactivate/${id}`, {});
  }

  changePassword(payload: ChangeAdministradorPasswordRequest): Observable<Response<string>> {
    return this.http.post<Response<string>>(this.API_URL + '/update-password', payload);
  }
}
