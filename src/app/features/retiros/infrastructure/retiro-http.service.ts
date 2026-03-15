import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PaginationResults, Response } from '../../../core/models';
import { AdminRetiroListItem, AdminRepartidorItem, AdminRetiroDetail, RetirosQueryRequest } from '../domain/retiro.model';
import { RetirosRepository } from '../domain/retiro.repository';

@Injectable({
  providedIn: 'root',
})
export class RetiroHttpService extends RetirosRepository {
  private http = inject(HttpClient);

  private readonly API_BASE = environment.API_URL + '/api/v1/administrador/retiros';

  getAdminRetiros(query: RetirosQueryRequest): Observable<PaginationResults<AdminRetiroListItem>> {
    let params = new HttpParams()
      .set('Page', query.page.toString())
      .set('PageSize', query.pageSize.toString());

    if (query.estado) params = params.set('Estado', query.estado);
    if (query.repartidorId) params = params.set('RepartidorId', query.repartidorId);
    if (query.desde) params = params.set('Desde', query.desde);
    if (query.hasta) params = params.set('Hasta', query.hasta);

    return this.http
      .get<PaginationResults<AdminRetiroListItem> | Response<PaginationResults<AdminRetiroListItem>>>(`${this.API_BASE}/solicitudes`, {
        params,
      })
      .pipe(
        map((resp) => {
          const payload = (resp as Response<PaginationResults<AdminRetiroListItem>>).payload;
          return payload ? payload : (resp as PaginationResults<AdminRetiroListItem>);
        })
      );
  }

  getRepartidores(): Observable<AdminRepartidorItem[]> {
    return this.http
      .get<AdminRepartidorItem[] | Response<AdminRepartidorItem[]>>(`${this.API_BASE}/repartidores`)
      .pipe(
        map((resp) => {
          const list = (resp as Response<AdminRepartidorItem[]>).payload ?? (resp as AdminRepartidorItem[]);
          return (list ?? []).map((item) => {
            const usuario: any = (item as any).usuario ?? (item as any).Usuario ?? {};
            const vehiculo: any = (item as any).vehiculo ?? (item as any).Vehiculo ?? {};
            return {
              id: item.id ?? (item as any).Id ?? '',
              usuarioId: item.usuarioId ?? (item as any).UsuarioId ?? null,
              nombres: item.nombres ?? usuario.nombres ?? usuario.Nombres ?? null,
              apellidos: item.apellidos ?? usuario.apellidos ?? usuario.Apellidos ?? null,
              vehiculo: item.vehiculo ?? vehiculo.nombre ?? vehiculo.Nombre ?? null,
              vehiculoId: item.vehiculoId ?? (item as any).VehiculoId ?? null,
              placa: item.placa ?? (item as any).Placa ?? null,
              activo: item.activo ?? (item as any).Activo ?? false,
            } as AdminRepartidorItem;
          });
        })
      );
  }

  getRetiroDetalle(id: string): Observable<AdminRetiroDetail> {
    return this.http
      .get<AdminRetiroDetail | Response<AdminRetiroDetail>>(`${this.API_BASE}/${id}`)
      .pipe(map((resp) => (resp as Response<AdminRetiroDetail>).payload ?? (resp as AdminRetiroDetail)));
  }

  aprobarRetiro(id: string, notaAdmin?: string | null): Observable<void> {
    return this.http.post<void>(`${this.API_BASE}/${id}/aprobar`, {
      notaAdmin: notaAdmin ?? null,
    });
  }

  rechazarRetiro(id: string, motivo: string): Observable<void> {
    return this.http.post<void>(`${this.API_BASE}/${id}/rechazar`, {
      motivo,
    });
  }
}
