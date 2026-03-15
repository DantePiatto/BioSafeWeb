import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { NegocioUsuariosRepository } from '../domain/negocio-usuarios.repository';
import { UsuarioNegocioPaginationRequest, AsignarUsuarioNegocioRequest } from '../domain/negocio-usuarios.request';
import { UsuarioAdministradorNegocio, UsuarioAdministradorNegocioListResponse } from '../domain/negocio-usuarios.model';
import { PaginationResults, Response } from '../../../core/models';

@Injectable({ providedIn: 'root' })
export class NegocioUsuariosHttpService extends NegocioUsuariosRepository {
  private http = inject(HttpClient);
  private readonly API_URL = environment.API_URL + '/api/v1/negocio-usuarios';

  getPagination(req: UsuarioNegocioPaginationRequest): Observable<PaginationResults<UsuarioAdministradorNegocio>> {
    let params = new HttpParams()
      .set('PageNumber', String(req.page))
      .set('PageSize', String(req.pageSize))
      .set('NegocioId', req.negocioId);

    if (req.sort) params = params.set('OrderBy', req.sort);
    if (req.dir) params = params.set('OrderAsc', String(req.dir === 'asc'));
    if (req.search) params = params.set('Search', req.search);

    return this.http
      .get<Response<PaginationResults<UsuarioAdministradorNegocio>>>(`${this.API_URL}/get-pagination-usuarios`, { params })
      .pipe(map(r => r.payload));
  }

  asignarUsuariosNegocio(payload: AsignarUsuarioNegocioRequest) {
    return this.http.patch<Response<string>>(`${this.API_URL}/asignar`, payload);
  }

  getAllUsuariosNegocio(negocioId: string): Observable<UsuarioAdministradorNegocioListResponse[]> {
    return this.http
      .get<Response<UsuarioAdministradorNegocioListResponse[]>>(`${this.API_URL}/get-all-by-negocio/${negocioId}`, )
      .pipe(map(r => r.payload));
  }
}
