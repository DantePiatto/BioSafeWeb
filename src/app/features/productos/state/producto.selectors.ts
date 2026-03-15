import { createFeatureSelector, createSelector } from '@ngrx/store';
import { productosFeatureKey, ProductosState } from './producto.reducer';

// 🔑 Debe coincidir con el nombre con el que registraste el reducer en provideState(...)

export const selectProductsState =
  createFeatureSelector<ProductosState>(productosFeatureKey);

export const selectRows      = createSelector(selectProductsState, s => s.rows.filter(r => r.activo));
export const selectTotal     = createSelector(selectProductsState, s => s.total);
export const selectLoading   = createSelector(selectProductsState, s => s.loading);
export const selectHeaders   = createSelector(selectProductsState, s => s.headers);
export const selectError     = createSelector(selectProductsState, s => s.error ?? null);
export const selectIsSaving     = createSelector(selectProductsState, s => s.isSaving ?? false);
export const selectIsLoadingForm     = createSelector(selectProductsState, s => s.isLoadingForm );
export const selectForm     = createSelector(selectProductsState, s => s.form ?? null);
export const selectTipoCategoriasProductos      = createSelector(selectProductsState, s => s.tipoCategoriasProductos);

export const selectQuery     = createSelector(selectProductsState, s => s.query);
export const selectPage      = createSelector(selectQuery, q => q.page);
export const selectPageSize  = createSelector(selectQuery, q => q.pageSize);
export const selectSort      = createSelector(selectQuery, q => q.sort);
export const selectDir       = createSelector(selectQuery, q => q.dir ?? 'asc');
export const selectSearch    = createSelector(selectQuery, q => q.search ?? '');

// Derivados útiles
export const selectTotalPages = createSelector(
  selectTotal, selectPageSize,
  (total, size) => Math.max(1, Math.ceil(total / Math.max(1, size)))
);

export const selectCanPrev = createSelector(selectPage, p => p > 1);
export const selectCanNext = createSelector(selectPage, selectTotalPages, (p, t) => p < t);

// (Opcional) query ya “normalizada” para la API
export const selectQueryForApi = createSelector(selectQuery, q => ({
  restauranteId: q.restauranteId,
  page: q.page,
  pageSize: q.pageSize,
  sort: q.sort ?? undefined,
  dir: q.dir ?? 'asc',
  search: (q.search ?? '').trim() || undefined,
}));

// Sucursales
export const selectSucursalesState = createSelector(selectProductsState, s => s.sucursales);
export const selectSucursales = createSelector(selectSucursalesState, s => s.items);
export const selectSucursalesLoading = createSelector(selectSucursalesState, s => s.isLoading);

// Grupos modificadores
export const selectGruposModificadoresState = createSelector(selectProductsState, s => s.gruposModificadores);
export const selectGruposModificadores = createSelector(selectGruposModificadoresState, s => s.items);
export const selectGruposModificadoresLoading = createSelector(selectGruposModificadoresState, s => s.isLoading);
export const selectGruposModificadoresSaving = createSelector(selectGruposModificadoresState, s => s.isSaving);
