import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PaginationResults, Response } from '../../../core/models';
import { Categoria, CategoriaPaginationRequest } from '../domain/categoria.model';
import { CategoriaRepository } from '../domain/categoria.repository';

@Injectable({ providedIn: 'root' })
export class CategoriaHttpService extends CategoriaRepository {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.API_URL}/api/v1/categorias`;

  getPagination(request: CategoriaPaginationRequest): Observable<PaginationResults<Categoria>> {
    let params = new HttpParams()
      .set('PageNumber', request.page.toString())
      .set('PageSize', request.pageSize.toString())
      .set('IncludeInactive', true);

    if (request.sort) params = params.set('OrderBy', request.sort);
    if (request.dir) params = params.set('OrderAsc', String(request.dir === 'asc'));
    if (request.search) params = params.set('Search', request.search);

    return this.http.get<Response<PaginationResults<any>>>(`${this.apiUrl}/get-pagination`, { params }).pipe(
      map(resp => ({
        ...resp.payload,
        results: resp.payload.results.map(mapCategoriaResponse),
      }))
    );
  }

   getAll(): Observable<Categoria[]> {
    return this.http
      .get<Response<Categoria[]>>(`${this.apiUrl}/get-all`)
      .pipe(map(resp =>resp.payload));
  }

  getById(id: string): Observable<Categoria> {
    return this.http
      .get<Response<any>>(`${this.apiUrl}/get-by-id/${id}`)
      .pipe(map(resp => mapCategoriaResponse(resp.payload)));
  }

  create(formData: FormData): Observable<Response<string>> {
    return this.http.post<Response<string>>(`${this.apiUrl}/register`, formData);
  }

  update(formData: FormData): Observable<Response<string>> {
    return this.http.put<Response<string>>(`${this.apiUrl}/update`, formData);
  }

  delete(id: string): Observable<Response<string>> {
    return this.http.delete<Response<string>>(`${this.apiUrl}/delete/${id}`);
  }
}

function mapCategoriaResponse(response: any): Categoria {
  const dto = response ?? {};
  return {
    id: dto.id,
    nombre: dto.nombre,
    descripcion: dto.descripcion,
    logoUrl: dto.logoUrl ?? dto.imagenUrl ?? null,
    imagenUrl: dto.imagenUrl ?? dto.logoUrl ?? null,
    orden: dto.orden,
    activo: dto.activo,
  };
}
