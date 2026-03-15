import { createActionGroup, emptyProps, props } from '@ngrx/store';
import {
  VentasPorPeriodoResponse,
  ProductosMasVendidosData,
  EstadoPedidosResponse,
  RendimientoSucursalesData,
  ComisionesRepartidoresData,
  ReporteFiltros
} from '../domain/reportes.model';

export const ReportesActions = createActionGroup({
  source: 'Reportes',
  events: {
    'Set Tab': props<{ tab: 'ventas' | 'productos' | 'pedidos' | 'sucursales' | 'comisiones' }>(),
    
    'Load Ventas Por Periodo': props<{ filtros: ReporteFiltros }>(),
    'Load Ventas Por Periodo Success': props<{ data: VentasPorPeriodoResponse }>(),
    'Load Ventas Por Periodo Failure': props<{ error: string }>(),
    
    'Load Productos Mas Vendidos': props<{ filtros: ReporteFiltros }>(),
    'Load Productos Mas Vendidos Success': props<{ data: ProductosMasVendidosData }>(),
    'Load Productos Mas Vendidos Failure': props<{ error: string }>(),
    
    'Load Estado Pedidos': props<{ filtros: ReporteFiltros }>(),
    'Load Estado Pedidos Success': props<{ data: EstadoPedidosResponse }>(),
    'Load Estado Pedidos Failure': props<{ error: string }>(),
    
    'Load Rendimiento Sucursales': props<{ filtros: ReporteFiltros }>(),
    'Load Rendimiento Sucursales Success': props<{ data: RendimientoSucursalesData }>(),
    'Load Rendimiento Sucursales Failure': props<{ error: string }>(),
    
    'Load Comisiones Repartidores': props<{ filtros: ReporteFiltros }>(),
    'Load Comisiones Repartidores Success': props<{ data: ComisionesRepartidoresData }>(),
    'Load Comisiones Repartidores Failure': props<{ error: string }>(),

    'Exportar': props<{ tipo: string; filtros: ReporteFiltros; formato: 'PDF' | 'EXCEL' }>(),
    'Exportar Success': emptyProps(),
    'Exportar Failure': props<{ error: string }>(),
    
    'Reset': emptyProps(),
  }
});
