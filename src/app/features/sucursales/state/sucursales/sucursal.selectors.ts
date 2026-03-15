import { createFeatureSelector, createSelector } from '@ngrx/store';
import { sucursalesFeatureKey, SucursalesState } from './sucursal.reducer';

export const selectSucursalesState = createFeatureSelector<SucursalesState>(sucursalesFeatureKey);

export const selectRows      = createSelector(selectSucursalesState, s => s.rows);
export const selectTotal     = createSelector(selectSucursalesState, s => s.total);
export const selectLoading   = createSelector(selectSucursalesState, s => s.loading);
export const selectHeaders   = createSelector(selectSucursalesState, s => s.headers);
export const selectError     = createSelector(selectSucursalesState, s => s.error ?? null);
export const selectIsLoadingForm     = createSelector(selectSucursalesState, s => s.isLoadingForm );
export const selectForm     = createSelector(selectSucursalesState, s => s.form ?? null);

export const selectQuery     = createSelector(selectSucursalesState, s => s.query);
export const selectPage      = createSelector(selectQuery, q => q.page);
export const selectPageSize  = createSelector(selectQuery, q => q.pageSize);
export const selectSort      = createSelector(selectQuery, q => q.sort);
export const selectDir       = createSelector(selectQuery, q => q.dir ?? 'asc');
export const selectSearch    = createSelector(selectQuery, q => q.search ?? '');
export const selectRestauranteId = createSelector(selectQuery, q => q.restauranteId);

export const selectQueryForApi = createSelector(selectQuery, q => ({
  restauranteId: q.restauranteId,
  page: q.page,
  pageSize: q.pageSize,
  sort: q.sort ?? undefined,
  dir: q.dir ?? 'asc',
  search: (q.search ?? '').trim() || undefined,
}));

// ==============================
// SELECTORES: ADMIN SUCURSAL
// ==============================

// Padre principal del subestado
export const selectAdminSucursal = createSelector(
  selectSucursalesState,
  (s) => s.adminSucursal
);

// --- Hijos ---
export const selectAdminSucursalRows = createSelector(
  selectAdminSucursal,
  (a) => a.rows
);

export const selectAdminSucursalTotal = createSelector(
  selectAdminSucursal,
  (a) => a.total
);

export const selectAdminSucursalLoading = createSelector(
  selectAdminSucursal,
  (a) => a.loading
);

export const selectAdminSucursalHeaders = createSelector(
  selectAdminSucursal,
  (a) => a.headers
);

export const selectAdminSucursalError = createSelector(
  selectAdminSucursal,
  (a) => a.error ?? null
);

// --- Query principal ---
export const selectAdminSucursalQuery = createSelector(
  selectAdminSucursal,
  (a) => a.query
);

// --- Hijos del query ---
export const selectAdminSucursalPage = createSelector(
  selectAdminSucursalQuery,
  (q) => q.page
);

export const selectAdminSucursalPageSize = createSelector(
  selectAdminSucursalQuery,
  (q) => q.pageSize
);

export const selectAdminSucursalSearch = createSelector(
  selectAdminSucursalQuery,
  (q) => q.search ?? ''
);

// --- Query preparado para API ---
export const selectAdminSucursalQueryForApi = createSelector(
  selectAdminSucursalQuery,
  (q) => ({
    page: q.page,
    pageSize: q.pageSize,
    search: (q.search ?? '').trim() || undefined,
  })
);

export const changeSortAdminSucursal      = createSelector(selectAdminSucursalQuery, q => q.sort);
