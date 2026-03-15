import { createFeatureSelector, createSelector } from '@ngrx/store';
import { reportesFeatureKey, ReportesState } from './reportes.reducer';

export const selectReportesState = createFeatureSelector<ReportesState>(reportesFeatureKey);

export const selectActiveTab = createSelector(selectReportesState, s => s.activeTab);

export const selectVentasPorPeriodo = createSelector(selectReportesState, s => s.ventasPorPeriodo);
export const selectProductosMasVendidos = createSelector(selectReportesState, s => s.productosMasVendidos);
export const selectEstadoPedidos = createSelector(selectReportesState, s => s.estadoPedidos);
export const selectRendimientoSucursales = createSelector(selectReportesState, s => s.rendimientoSucursales);
export const selectComisionesRepartidores = createSelector(selectReportesState, s => s.comisionesRepartidores);

export const selectLoadingVentas = createSelector(selectReportesState, s => s.loadingVentas);
export const selectLoadingProductos = createSelector(selectReportesState, s => s.loadingProductos);
export const selectLoadingPedidos = createSelector(selectReportesState, s => s.loadingPedidos);
export const selectLoadingSucursales = createSelector(selectReportesState, s => s.loadingSucursales);
export const selectLoadingComisiones = createSelector(selectReportesState, s => s.loadingComisiones);
export const selectLoadingExport = createSelector(selectReportesState, s => s.loadingExport);

export const selectErrorVentas = createSelector(selectReportesState, s => s.errorVentas);
export const selectErrorProductos = createSelector(selectReportesState, s => s.errorProductos);
export const selectErrorPedidos = createSelector(selectReportesState, s => s.errorPedidos);
export const selectErrorSucursales = createSelector(selectReportesState, s => s.errorSucursales);
export const selectErrorComisiones = createSelector(selectReportesState, s => s.errorComisiones);
export const selectErrorExport = createSelector(selectReportesState, s => s.errorExport);
