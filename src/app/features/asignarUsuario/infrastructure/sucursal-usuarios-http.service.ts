import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { SucursalUsuariosRepository } from '../domain/sucursal-usuarios.repository';
import { UsuarioAdministradorSucursal, UsuarioAdministradorSucursalListResponse, UsuarioAdministradorSucursalPaginationRequest } from '../domain/sucursal-usuarios.model';
import { map, Observable } from 'rxjs';
import { PaginationResults, Response } from '../../../core/models';
import { AsignarUsuarioAdministradorSucursalRequest } from '../domain/sucursal-usuarios.request';

@Injectable({ providedIn: 'root' })
export class SucursalUsuariosHttpService extends SucursalUsuariosRepository {
  private http = inject(HttpClient);
  private readonly API_URL = environment.API_URL + '/api/v1/sucursales-usuarios';

  getPagination(req: UsuarioAdministradorSucursalPaginationRequest): Observable<PaginationResults<UsuarioAdministradorSucursal>> {
      let params = new HttpParams()
        .set('PageNumber', String(req.page))
        .set('PageSize', String(req.pageSize))
        .set('SucursalId', req.sucursalId);
      if (req.sort) params = params.set('OrderBy', req.sort);
      if (req.dir) params = params.set('OrderAsc', String(req.dir === 'asc'));
      if (req.search) params = params.set('Search', req.search);
  
      return this.http.get<Response<PaginationResults<UsuarioAdministradorSucursal>>>(this.API_URL + '/get-pagination-usuarios', { params }).pipe(
        map(r => r.payload)
      );
  }

  asignarUsuariosSucursal(payload: AsignarUsuarioAdministradorSucursalRequest): Observable<Response<string>> {
    return this.http.patch<Response<string>>(`${this.API_URL}/asignar-usuarios-sucursal`, payload);
  }

  getAllUsuariosSucursalBySucursalId(sucursalId: string): Observable<UsuarioAdministradorSucursalListResponse[]> {
    return this.http
      .get<Response<UsuarioAdministradorSucursalListResponse[]>>(`${this.API_URL}/get-all-by-sucursal/${sucursalId}`)
      .pipe(map(r => r.payload));
  }

}
