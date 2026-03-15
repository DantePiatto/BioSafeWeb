import { Observable } from 'rxjs';
import {
  VentasPorPeriodoResponse,
  ProductoMasVendidoResponse,
  ProductosMasVendidosData,
  EstadoPedidosResponse,
  RendimientoSucursalesData,
  ComisionesRepartidoresData,
  ReporteFiltros
} from './reportes.model';

export abstract class ReportesRepository {
  abstract getVentasPorPeriodo(filtros: ReporteFiltros): Observable<VentasPorPeriodoResponse>;
  abstract getProductosMasVendidos(filtros: ReporteFiltros): Observable<ProductosMasVendidosData>;
  abstract getEstadoPedidos(filtros: ReporteFiltros): Observable<EstadoPedidosResponse>;
  abstract getRendimientoSucursales(filtros: ReporteFiltros): Observable<RendimientoSucursalesData>;
  abstract getComisionesRepartidores(filtros: ReporteFiltros): Observable<ComisionesRepartidoresData>;
  
  abstract exportarVentasPorPeriodo(filtros: ReporteFiltros, formato: 'PDF' | 'EXCEL'): Observable<Blob>;
  abstract exportarProductosMasVendidos(filtros: ReporteFiltros, formato: 'PDF' | 'EXCEL'): Observable<Blob>;
  abstract exportarEstadoPedidos(filtros: ReporteFiltros, formato: 'PDF' | 'EXCEL'): Observable<Blob>;
  abstract exportarRendimientoSucursales(filtros: ReporteFiltros, formato: 'PDF' | 'EXCEL'): Observable<Blob>;
  abstract exportarComisionesRepartidores(filtros: ReporteFiltros, formato: 'PDF' | 'EXCEL'): Observable<Blob>;
}
