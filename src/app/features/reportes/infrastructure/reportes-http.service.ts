import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { Observable, map } from 'rxjs';
import { Response } from '../../../core/models';
import {
  VentasPorPeriodoResponse,
  ProductosMasVendidosData,
  EstadoPedidosResponse,
  RendimientoSucursalesData,
  ComisionesRepartidoresData,
  ReporteFiltros
} from '../domain/reportes.model';
import { ReportesRepository } from '../domain/reportes.repository';

@Injectable({ providedIn: 'root' })
export class ReportesHttpService extends ReportesRepository {
  private http = inject(HttpClient);
  private readonly API_URL = environment.API_URL + '/api/v1/reportes';

  getVentasPorPeriodo(filtros: ReporteFiltros): Observable<VentasPorPeriodoResponse> {
    let params = new HttpParams()
      .set('fechaInicio', filtros.fechaInicio.toISOString())
      .set('fechaFin', filtros.fechaFin.toISOString())
      .set('agrupacion', filtros.agrupacion || 'DIARIO');

    if (filtros.sucursalId) {
      params = params.set('sucursalId', filtros.sucursalId);
    }

    if (filtros.negocioId) params = params.set('negocioId', filtros.negocioId);

    return this.http.get<Response<any>>(`${this.API_URL}/ventas-por-periodo`, { params })
      .pipe(
        map(resp => {
          const data = resp.payload;
          const ventas = Array.isArray(data.ventas) ? data.ventas : [];
          const agrupacion = filtros.agrupacion || 'DIARIO';
          
          const promedioTicketGlobal = data.resumen?.promedioTicketGlobal;
          const promedioTicketValue = typeof promedioTicketGlobal === 'number' 
            ? promedioTicketGlobal
            : (promedioTicketGlobal?.parsedValue 
              ?? (typeof promedioTicketGlobal?.source === 'string' 
                ? parseFloat(promedioTicketGlobal.source) 
                : promedioTicketGlobal?.source)
              ?? 0);
          
          return {
            periodos: ventas.map((venta: any, index: number) => ({
              periodo: this.formatPeriodo(venta.fecha, agrupacion, index === ventas.length - 1 ? filtros.fechaFin : undefined),
              ventas: venta.totalVentas,
              pedidos: venta.cantidadPedidos,
              promedioTicket: venta.promedioTicket,
              propinas: venta.totalPropinas,
              descuentos: venta.totalDescuentos,
              delivery: venta.totalDelivery
            })),
            totalVentas: data.resumen?.totalVentas ?? 0,
            totalPedidos: data.resumen?.totalPedidos ?? 0,
            promedioTicket: promedioTicketValue,
            totalDescuentos: data.resumen?.totalDescuentos ?? 0,
            ventaNeta: data.resumen?.ventaNeta ?? 0
          };
        })
      );
  }

  private formatPeriodo(fecha: string, agrupacion: string, fechaFinFiltro?: Date): string {
    if (!fecha) return '-';
    
    const date = new Date(fecha);
    
    if (agrupacion === 'DIARIO') {
      return date.toLocaleDateString('es-PE');
    }
    
    if (agrupacion === 'SEMANAL') {
      const inicioSemana = new Date(date);
      const diaSemana = date.getDay();
      const diffInicio = diaSemana === 0 ? -6 : 1 - diaSemana;
      inicioSemana.setDate(date.getDate() + diffInicio);
      
      const finSemana = new Date(inicioSemana);
      finSemana.setDate(inicioSemana.getDate() + 6);
      
      return `${inicioSemana.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' })} - ${finSemana.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' })}`;
    }
    
    if (agrupacion === 'MENSUAL') {
      const inicioMes = new Date(date.getFullYear(), date.getMonth(), 1);
      const finMes = fechaFinFiltro ? new Date(fechaFinFiltro) : new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      return `${inicioMes.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' })} - ${finMes.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' })}`;
    }
    
    return date.toLocaleDateString('es-PE');
  }

  getProductosMasVendidos(filtros: ReporteFiltros): Observable<ProductosMasVendidosData> {
    let params = new HttpParams()
      .set('fechaInicio', filtros.fechaInicio.toISOString())
      .set('fechaFin', filtros.fechaFin.toISOString())
      .set('top', (filtros.top || 10).toString());

    if (filtros.sucursalId) {
      params = params.set('sucursalId', filtros.sucursalId);
    }

    if (filtros.negocioId) params = params.set('negocioId', filtros.negocioId);

    return this.http.get<Response<any>>(`${this.API_URL}/productos-mas-vendidos`, { params })
      .pipe(
        map(resp => {
          const data = resp.payload;
          const productos = Array.isArray(data.productos) ? data.productos : [];
          const totalPropinas = productos.reduce((sum: number, p: any) => sum + (p.totalPropinas || 0), 0);
          
          return {
            productos: productos.map((producto: any) => ({
              productoId: producto.productoId,
              nombre: producto.nombreProducto,
              cantidadVendida: producto.cantidadVendida,
              totalVentas: producto.totalIngresos,
              precioPromedio: producto.precioPromedio,
              totalPropinas: producto.totalPropinas
            })),
            resumen: {
              totalProductosUnicos: data.resumen?.totalProductosUnicos || 0,
              totalUnidadesVendidas: data.resumen?.totalUnidadesVendidas || 0,
              ingresoTotal: data.resumen?.ingresoTotal || 0,
              totalPropinas
            }
          };
        })
      );
  }

  getEstadoPedidos(filtros: ReporteFiltros): Observable<EstadoPedidosResponse> {
    let params = new HttpParams()
      .set('fechaInicio', filtros.fechaInicio.toISOString())
      .set('fechaFin', filtros.fechaFin.toISOString());

    if (filtros.sucursalId) {
      params = params.set('sucursalId', filtros.sucursalId);
    }

    if (filtros.negocioId) params = params.set('negocioId', filtros.negocioId);

    return this.http.get<Response<EstadoPedidosResponse>>(`${this.API_URL}/estado-pedidos`, { params })
      .pipe(
        map(resp => resp.payload)
      );
  }

  getRendimientoSucursales(filtros: ReporteFiltros): Observable<RendimientoSucursalesData> {
    let params = new HttpParams()
      .set('fechaInicio', filtros.fechaInicio.toISOString())
      .set('fechaFin', filtros.fechaFin.toISOString());

    if (filtros.negocioId) params = params.set('negocioId', filtros.negocioId);

    return this.http.get<Response<RendimientoSucursalesData>>(`${this.API_URL}/rendimiento-sucursales`, { params })
      .pipe(map(resp => resp.payload));
  }

  getComisionesRepartidores(filtros: ReporteFiltros): Observable<ComisionesRepartidoresData> {
    let params = new HttpParams()
      .set('fechaInicio', filtros.fechaInicio.toISOString())
      .set('fechaFin', filtros.fechaFin.toISOString());

    if (filtros.repartidorId) params = params.set('repartidorId', filtros.repartidorId);

    return this.http.get<Response<ComisionesRepartidoresData>>(`${this.API_URL}/comisiones-repartidores`, { params })
      .pipe(map(resp => resp.payload));
  }

  exportarVentasPorPeriodo(filtros: ReporteFiltros, formato: 'PDF' | 'EXCEL'): Observable<Blob> {
    let params = new HttpParams()
      .set('fechaInicio', filtros.fechaInicio.toISOString())
      .set('fechaFin', filtros.fechaFin.toISOString())
      .set('agrupacion', filtros.agrupacion || 'DIARIO')
      .set('exportar', formato);

    if (filtros.sucursalId) {
      params = params.set('sucursalId', filtros.sucursalId);
    }

    if (filtros.negocioId) params = params.set('negocioId', filtros.negocioId);

    return this.http.get(`${this.API_URL}/ventas-por-periodo`, { params, responseType: 'blob' });
  }

  exportarProductosMasVendidos(filtros: ReporteFiltros, formato: 'PDF' | 'EXCEL'): Observable<Blob> {
    let params = new HttpParams()
      .set('fechaInicio', filtros.fechaInicio.toISOString())
      .set('fechaFin', filtros.fechaFin.toISOString())
      .set('top', (filtros.top || 10).toString())
      .set('exportar', formato);

    if (filtros.sucursalId) {
      params = params.set('sucursalId', filtros.sucursalId);
    }

    if (filtros.negocioId) params = params.set('negocioId', filtros.negocioId);

    return this.http.get(`${this.API_URL}/productos-mas-vendidos`, { params, responseType: 'blob' });
  }

  exportarEstadoPedidos(filtros: ReporteFiltros, formato: 'PDF' | 'EXCEL'): Observable<Blob> {
    let params = new HttpParams()
      .set('fechaInicio', filtros.fechaInicio.toISOString())
      .set('fechaFin', filtros.fechaFin.toISOString())
      .set('exportar', formato);

    if (filtros.sucursalId) {
      params = params.set('sucursalId', filtros.sucursalId);
    }

    if (filtros.negocioId) params = params.set('negocioId', filtros.negocioId);

    return this.http.get(`${this.API_URL}/estado-pedidos`, { params, responseType: 'blob' });
  }

  exportarRendimientoSucursales(filtros: ReporteFiltros, formato: 'PDF' | 'EXCEL'): Observable<Blob> {
    let params = new HttpParams()
      .set('fechaInicio', filtros.fechaInicio.toISOString())
      .set('fechaFin', filtros.fechaFin.toISOString())
      .set('exportar', formato);

    if (filtros.negocioId) params = params.set('negocioId', filtros.negocioId);

    return this.http.get(`${this.API_URL}/rendimiento-sucursales`, { params, responseType: 'blob' });
  }

  exportarComisionesRepartidores(filtros: ReporteFiltros, formato: 'PDF' | 'EXCEL'): Observable<Blob> {
    let params = new HttpParams()
      .set('fechaInicio', filtros.fechaInicio.toISOString())
      .set('fechaFin', filtros.fechaFin.toISOString())
      .set('exportar', formato);

    if (filtros.repartidorId) params = params.set('repartidorId', filtros.repartidorId);

    return this.http.get(`${this.API_URL}/comisiones-repartidores`, { params, responseType: 'blob' });
  }
}
