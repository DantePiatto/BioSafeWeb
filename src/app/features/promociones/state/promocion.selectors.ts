import { createFeatureSelector, createSelector } from '@ngrx/store';
import { promocionesFeatureKey, PromocionesState } from './promocion.reducer';

export const selectPromocionesState = createFeatureSelector<PromocionesState>(promocionesFeatureKey);

export const selectRows = createSelector(selectPromocionesState, s => s.rows);
export const selectAll = createSelector(selectPromocionesState, s => s.rows);
export const selectTotal = createSelector(selectPromocionesState, s => s.total);
export const selectLoading = createSelector(selectPromocionesState, s => s.loading);
export const selectHeaders = createSelector(selectPromocionesState, s => s.headers);
export const selectError = createSelector(selectPromocionesState, s => s.error ?? null);
export const selectIsSaving = createSelector(selectPromocionesState, s => s.isSaving ?? false);
export const selectIsLoadingForm = createSelector(selectPromocionesState, s => s.isLoadingForm);
export const selectForm = createSelector(selectPromocionesState, s => s.form ?? null);

export const selectQuery = createSelector(selectPromocionesState, s => s.query);
export const selectPage = createSelector(selectQuery, q => q.page);
export const selectPageSize = createSelector(selectQuery, q => q.pageSize);
export const selectSort = createSelector(selectQuery, q => q.sort);
export const selectDir = createSelector(selectQuery, q => q.dir ?? 'asc');
export const selectSearch = createSelector(selectQuery, q => q.search ?? '');

export const selectTotalPages = createSelector(
  selectTotal, selectPageSize,
  (total, size) => Math.max(1, Math.ceil(total / Math.max(1, size)))
);

export const selectCanPrev = createSelector(selectPage, p => p > 1);
export const selectCanNext = createSelector(selectPage, selectTotalPages, (p, t) => p < t);

export const selectQueryForApi = createSelector(selectQuery, q => ({
  negocioId: q.filterType === 'negocio' ? (q.negocioId || undefined) : undefined,
  sucursalId: q.filterType === 'sucursal' ? (q.sucursalId || undefined) : undefined,
  page: q.page,
  pageSize: q.pageSize,
  sort: q.sort ?? undefined,
  dir: q.dir ?? 'asc',
  search: (q.search ?? '').trim() || undefined,
}));
export const selectSucursales = createSelector(selectPromocionesState, s => s.sucursales);
export const selectTipoDescuento = createSelector(selectPromocionesState, s => s.tipoDescuento);
export const selectTipoAplicacion = createSelector(selectPromocionesState, s => s.tipoAplicacion);
export const selectCategorias = createSelector(selectPromocionesState, s => s.categorias);
export const selectProductos = createSelector(selectPromocionesState, s => s.productos);
