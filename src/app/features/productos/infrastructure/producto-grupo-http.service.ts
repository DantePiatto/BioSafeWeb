import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Response } from '../../../core';
import { ProductoGrupo } from '../domain/producto-grupo.model';
import { ProductoGrupoRepository } from '../domain/producto-grupo.repository';

@Injectable({ providedIn: 'root' })
export class ProductoGrupoHttpService extends ProductoGrupoRepository {
  private http = inject(HttpClient);
  private readonly API_URL = environment.API_URL + '/api/v1/producto-grupos';

  getGruposByProducto(productoId: string): Observable<ProductoGrupo[]> {
    return this.http
      .get<Response<any[]>>(`${this.API_URL}/get-grupos-by-producto/${productoId}`)
      .pipe(
        map(resp => (resp.payload || []).map(item => ({
          id: item.id,
          prioridad: item.prioridad,
          activo: item.activo,
          grupo: item.grupo
        })))
      );
  }

  createProductoGrupo(productoId: string, grupoId: string, prioridad: number): Observable<Response<any>> {
    return this.http.post<Response<any>>(`${this.API_URL}/register`, { productoId, grupoId, prioridad });
  }

  updateProductoGrupo(id: string, prioridad: number): Observable<Response<any>> {
    return this.http.put<Response<any>>(`${this.API_URL}/update`, { id, prioridad });
  }

  deleteProductoGrupo(id: string): Observable<Response<any>> {
    return this.http.delete<Response<any>>(`${this.API_URL}/delete/${id}`);
  }
}
