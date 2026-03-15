import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Response } from '../../../core/models';
import { DashboardMetrics } from '../domain/dashboard.model';

export interface DashboardFilters {
  desde?: string;
  hasta?: string;
  negocioId?: string;
  sucursalId?: string;
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);

  private readonly apiBase = `${environment.API_URL}/api/v1`;

  getMetrics(filters?: DashboardFilters): Observable<DashboardMetrics> {
    const params = this.buildParams(filters);

    return this.http
      .get<Response<DashboardMetrics>>(`${this.apiBase}/administrador/dashboard`, { params })
      .pipe(map(resp => resp.payload ?? this.createEmptyMetrics()));
  }

  private buildParams(filters?: DashboardFilters): HttpParams | undefined {
    if (!filters) {
      return undefined;
    }

    let params = new HttpParams();
    if (filters.desde) {
      params = params.set('desde', filters.desde);
    }
    if (filters.hasta) {
      params = params.set('hasta', filters.hasta);
    }
    if (filters.negocioId) {
      params = params.set('NegocioId', filters.negocioId);
    }
    if (filters.sucursalId) {
      params = params.set('SucursalId', filters.sucursalId);
    }
    return params.keys().length ? params : undefined;
  }

  private createEmptyMetrics(): DashboardMetrics {
    return {
      totals: {
        pedidos: 0,
        negociosActivos: 0,
        productosActivos: 0,
        repartidoresActivos: 0,
        ventasTotales: 0,
        ticketPromedio: 0,
        tiempoEntregaPromedio: 0,
      },
      pedidosPorEstado: [],
      pedidosPorMes: [],
      productosPorCategoria: [],
      negociosPorTipo: [],
      repartidoresPorVehiculo: [],
      parametrosEstadoPedido: [],
    };
  }
}
