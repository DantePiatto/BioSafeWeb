import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  VentasPorPeriodoResponse,
  ProductosMasVendidosData,
  EstadoPedidosResponse,
  RendimientoSucursalesData,
  ComisionesRepartidoresData,
  ReporteFiltros,
} from '../domain/reportes.model';
import { ReportesRepository } from '../domain/reportes.repository';

@Injectable({ providedIn: 'root' })
export class ReportesFacade {
  private repo = inject(ReportesRepository);

  getVentasPorPeriodo(filtros: ReporteFiltros): Observable<VentasPorPeriodoResponse> {
    return this.repo.getVentasPorPeriodo(filtros);
  }

  getProductosMasVendidos(filtros: ReporteFiltros): Observable<ProductosMasVendidosData> {
    return this.repo.getProductosMasVendidos(filtros);
  }

  getEstadoPedidos(filtros: ReporteFiltros): Observable<EstadoPedidosResponse> {
    return this.repo.getEstadoPedidos(filtros);
  }

  getRendimientoSucursales(filtros: ReporteFiltros): Observable<RendimientoSucursalesData> {
    return this.repo.getRendimientoSucursales(filtros);
  }

  getComisionesRepartidores(filtros: ReporteFiltros): Observable<ComisionesRepartidoresData> {
    return this.repo.getComisionesRepartidores(filtros);
  }

  // --- EXPORTACIONES ---
  exportarVentasPorPeriodo(filtros: ReporteFiltros, formato: 'PDF' | 'EXCEL'): Observable<Blob> {
    return this.repo.exportarVentasPorPeriodo(filtros, formato);
  }

  exportarProductosMasVendidos(filtros: ReporteFiltros, formato: 'PDF' | 'EXCEL'): Observable<Blob> {
    return this.repo.exportarProductosMasVendidos(filtros, formato);
  }

  exportarEstadoPedidos(filtros: ReporteFiltros, formato: 'PDF' | 'EXCEL'): Observable<Blob> {
    return this.repo.exportarEstadoPedidos(filtros, formato);
  }

  exportarRendimientoSucursales(filtros: ReporteFiltros, formato: 'PDF' | 'EXCEL'): Observable<Blob> {
    return this.repo.exportarRendimientoSucursales(filtros, formato);
  }

  exportarComisionesRepartidores(filtros: ReporteFiltros, formato: 'PDF' | 'EXCEL'): Observable<Blob> {
    return this.repo.exportarComisionesRepartidores(filtros, formato);
  }
}
