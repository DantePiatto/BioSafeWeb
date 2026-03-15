import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PaginationResults, Response } from '../../../core/models';
import { Grupo, GrupoPaginationRequest } from '../domain/grupo.model';
import { GrupoRepository } from '../domain/grupo.repository';

@Injectable({ providedIn: 'root' })
export class GrupoHttpService extends GrupoRepository {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.API_URL}/api/v1/grupos`;

  getAll(request: GrupoPaginationRequest): Observable<PaginationResults<Grupo>> {
    let params = new HttpParams()
      .set('PageNumber', request.page.toString())
      .set('PageSize', request.pageSize.toString());

    if (request.negocioId) params = params.set('NegocioId', request.negocioId);
    if (request.sort) params = params.set('OrderBy', request.sort);
    if (request.dir) params = params.set('OrderAsc', String(request.dir === 'asc'));
    if (request.search) params = params.set('Search', request.search);

    return this.http.get<Response<PaginationResults<any>>>(`${this.apiUrl}/get-pagination`, { params }).pipe(
      map(resp => ({
        results: resp.payload?.results?.map(mapGrupoResponse) ?? [],
        totalItems: resp.payload?.totalItems ?? 0,
        pageNumber: resp.payload?.pageNumber ?? request.page,
        pageSize: resp.payload?.pageSize ?? request.pageSize
      }))
    );
  }

  getOne(id: string): Observable<Grupo> {
    return this.http
      .get<Response<any>>(`${this.apiUrl}/get-by-id/${id}`)
      .pipe(map(resp => mapGrupoResponse(resp.payload)));
  }

  create(payload: any): Observable<Grupo> {
    return this.http.post<Response<any>>(`${this.apiUrl}/register`, payload)
      .pipe(map(resp => mapGrupoResponse(resp.payload)));
  }

  update(id: string, payload: any): Observable<Grupo> {
    return this.http.put<Response<any>>(`${this.apiUrl}/update`, { ...payload, id })
      .pipe(map(resp => mapGrupoResponse(resp.payload)));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<Response<void>>(`${this.apiUrl}/delete/${id}`)
      .pipe(map(() => undefined));
  }

  getPendientesPorProducto(productoId: string, negocioId: string): Observable<Grupo[]> {
    const params = new HttpParams()
      .set('productoId', productoId)
      .set('negocioId', negocioId);

    return this.http.get<Response<any[]>>(`${this.apiUrl}/pendientes-por-producto`, { params }).pipe(
      map(resp => (resp.payload ?? []).map(mapGrupoResponse))
    );
  }
}

function mapGrupoResponse(response: any): Grupo {
  const dto = response ?? {};
  return {
    id: dto.id,
    nombre: dto.nombre,
    tipoSeleccionId: dto.tipoSeleccionId,
    minSel: dto.minSel,
    maxSel: dto.maxSel,
    requerido: dto.requerido,
    activo: dto.activo,
    negocioId: dto.negocioId,
    modificadores: dto.modificadores?.map((mod: any) => ({
      id: mod.id,
      nombre: mod.nombre,
      precioExtra: mod.precioExtra,
      cantidadMaxima: mod.cantidadMaxima,
      activo: mod.activo
    })) ?? []
  };
}
