import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { PaginationResults, Response } from '../../../core/models';
import { SucursalRepository } from '../domain/sucursal.repository';
import { Sucursal, SucursalAdministradorPaginationRequest, SucursalAdministradorResumen, SucursalPaginationRequest } from '../domain/sucursal.model';
import { RegisterSucursalRequest, UpdateSucursalRequest } from '../domain/sucursal.request';
import { map, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SucursalHttpService extends SucursalRepository {
  private http = inject(HttpClient);
  private readonly API_URL = environment.API_URL + '/api/v1/sucursales';

  getPagination(req: SucursalPaginationRequest): Observable<PaginationResults<Sucursal>> {
    let params = new HttpParams()
      .set('PageNumber', String(req.page))
      .set('PageSize', String(req.pageSize))
      .set('NegocioId', req.restauranteId);
    if (req.sort) params = params.set('OrderBy', req.sort);
    if (req.dir) params = params.set('OrderAsc', String(req.dir === 'asc'));
    if (req.search) params = params.set('Search', req.search);

    return this.http.get<Response<PaginationResults<Sucursal>>>(this.API_URL + '/get-pagination-administrador', { params }).pipe(
      map(r => r.payload)
    );
  }

  getPaginationByAdministrador(req: SucursalAdministradorPaginationRequest): Observable<PaginationResults<SucursalAdministradorResumen>> {
    let params = new HttpParams()
      .set('PageNumber', String(req.page))
      .set('PageSize', String(req.pageSize));
    if (req.search) params = params.set('Search', req.search);
    if (req.negocioId) params = params.set('RestauranteId', req.negocioId);

    return this.http
      .get<Response<PaginationResults<any>>>(this.API_URL + '/get-pagination-administrador', { params })
      .pipe(
        map(r => {
          const payload = r.payload ?? {};
          const rawResults: any[] = Array.isArray(payload.results) ? payload.results : Array.isArray((payload as any).items) ? (payload as any).items : [];
          const results: SucursalAdministradorResumen[] = rawResults.map(item => ({
            id: item?.id ?? item?.sucursalId ?? '',
            nombre: item?.nombre ?? item?.sucursalNombre ?? '',
            negocioId: item?.restauranteId ?? item?.negocioId ?? item?.negocio?.id ?? '',
            negocioNombre: item?.restauranteNombre ?? item?.negocioNombre ?? item?.negocio?.nombre ?? '',
          })).filter(item => item.negocioId);

          const pageNumber = payload.pageNumber;
          const pageSize = payload.pageSize;
          const totalItems =
            payload.totalItems ;
          const totalPages =
            payload.totalPages ??
            (payload as any)?.totalNumberOfPages ??
            Math.max(1, Math.ceil((Number(totalItems) || 0) / Math.max(1, Number(pageSize) || 1)));

          return {
            pageNumber: Number(pageNumber) || req.page,
            pageSize: Number(pageSize) || req.pageSize,
            totalItems: Number(totalItems) || results.length,
            totalPages: Number(totalPages) || 1,
            results,
          };
        })
      );
  }

  getAllByRestaurante(negocioId: string): Observable<Sucursal[]> {
    return this.http.get<Response<Sucursal[]>>(this.API_URL + `/get-by-negocio/${negocioId}`).pipe(
      map(r => r.payload)
    );
  }

  getByNegocio(negocioId: string): Observable<Sucursal[]> {
    return this.http.get<Response<Sucursal[]>>(this.API_URL + `/get-by-negocio/${negocioId}`).pipe(
      map(r => r.payload || [])
    );
  }

  create(payload: RegisterSucursalRequest): Observable<Response<string>> {
    return this.http.post<Response<string>>(this.API_URL + '/register', payload);
  }

  update(payload: UpdateSucursalRequest): Observable<Response<string>> {
    return this.http.put<Response<string>>(this.API_URL + '/update', payload);
  }

  getById(id: string): Observable<Sucursal> {
    return this.http.get<Response<Sucursal>>(this.API_URL + `/get-by-id/${id}`).pipe(map(r => r.payload));
  }
}
