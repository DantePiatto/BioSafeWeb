import { createReducer, on } from '@ngrx/store';
import {
  VentasPorPeriodoResponse,
  ProductosMasVendidosData,
  EstadoPedidosResponse,
  RendimientoSucursalesData,
  ComisionesRepartidoresData
} from '../domain/reportes.model';
import { ReportesActions } from './reportes.action';

export interface ReportesState {
  activeTab: 'ventas' | 'productos' | 'pedidos' | 'sucursales' | 'comisiones';
  
  ventasPorPeriodo: VentasPorPeriodoResponse | null;
  productosMasVendidos: ProductosMasVendidosData | null;
  estadoPedidos: EstadoPedidosResponse | null;
  rendimientoSucursales: RendimientoSucursalesData | null;
  comisionesRepartidores: ComisionesRepartidoresData | null;
  
  loadingVentas: boolean;
  loadingProductos: boolean;
  loadingPedidos: boolean;
  loadingSucursales: boolean;
  loadingComisiones: boolean;
  loadingExport: boolean;
  
  errorVentas: string | null;
  errorProductos: string | null;
  errorPedidos: string | null;
  errorSucursales: string | null;
  errorComisiones: string | null;
  errorExport: string | null;
}

const initialState: ReportesState = {
  activeTab: 'ventas',
  
  ventasPorPeriodo: null,
  productosMasVendidos: null,
  estadoPedidos: null,
  rendimientoSucursales: null,
  comisionesRepartidores: null,
  
  loadingVentas: false,
  loadingProductos: false,
  loadingPedidos: false,
  loadingSucursales: false,
  loadingComisiones: false,
  loadingExport: false,
  
  errorVentas: null,
  errorProductos: null,
  errorPedidos: null,
  errorSucursales: null,
  errorComisiones: null,
  errorExport: null,
};

export const reportesFeatureKey = 'reportes';

export const reportesReducer = createReducer(
  initialState,
  
  on(ReportesActions.setTab, (state, { tab }) => ({
    ...state,
    activeTab: tab
  })),
  
  on(ReportesActions.loadVentasPorPeriodo, (state) => ({
    ...state,
    loadingVentas: true,
    errorVentas: null
  })),
  on(ReportesActions.loadVentasPorPeriodoSuccess, (state, { data }) => ({
    ...state,
    ventasPorPeriodo: data,
    loadingVentas: false
  })),
  on(ReportesActions.loadVentasPorPeriodoFailure, (state, { error }) => ({
    ...state,
    loadingVentas: false,
    errorVentas: error
  })),
  
  on(ReportesActions.loadProductosMasVendidos, (state) => ({
    ...state,
    loadingProductos: true,
    errorProductos: null
  })),
  on(ReportesActions.loadProductosMasVendidosSuccess, (state, { data }) => ({
    ...state,
    productosMasVendidos: data,
    loadingProductos: false
  })),
  on(ReportesActions.loadProductosMasVendidosFailure, (state, { error }) => ({
    ...state,
    loadingProductos: false,
    errorProductos: error
  })),
  
  on(ReportesActions.loadEstadoPedidos, (state) => ({
    ...state,
    loadingPedidos: true,
    errorPedidos: null
  })),
  on(ReportesActions.loadEstadoPedidosSuccess, (state, { data }) => ({
    ...state,
    estadoPedidos: data,
    loadingPedidos: false
  })),
  on(ReportesActions.loadEstadoPedidosFailure, (state, { error }) => ({
    ...state,
    loadingPedidos: false,
    errorPedidos: error
  })),
  
  on(ReportesActions.loadRendimientoSucursales, (state) => ({
    ...state,
    loadingSucursales: true,
    errorSucursales: null
  })),
  on(ReportesActions.loadRendimientoSucursalesSuccess, (state, { data }) => ({
    ...state,
    rendimientoSucursales: data,
    loadingSucursales: false
  })),
  on(ReportesActions.loadRendimientoSucursalesFailure, (state, { error }) => ({
    ...state,
    loadingSucursales: false,
    errorSucursales: error
  })),
  
  on(ReportesActions.loadComisionesRepartidores, (state) => ({
    ...state,
    loadingComisiones: true,
    errorComisiones: null
  })),
  on(ReportesActions.loadComisionesRepartidoresSuccess, (state, { data }) => ({
    ...state,
    comisionesRepartidores: data,
    loadingComisiones: false
  })),
  on(ReportesActions.loadComisionesRepartidoresFailure, (state, { error }) => ({
    ...state,
    loadingComisiones: false,
    errorComisiones: error
  })),

  on(ReportesActions.exportar, (state) => ({
    ...state,
    loadingExport: true,
    errorExport: null
  })),
  on(ReportesActions.exportarSuccess, (state) => ({
    ...state,
    loadingExport: false
  })),
  on(ReportesActions.exportarFailure, (state, { error }) => ({
    ...state,
    loadingExport: false,
    errorExport: error
  })),

  on(ReportesActions.reset, () => initialState)
);
