import { createFeatureSelector, createSelector } from '@ngrx/store';
import { asignarUsuarioFeatureKey, AsignarUsuarioState } from './asignarUsuario.reducer';

// --- FEATURE SELECTOR ---
export const selectAsignarUsuarioState =
  createFeatureSelector<AsignarUsuarioState>(asignarUsuarioFeatureKey);

// --- DATOS PRINCIPALES ---
export const selectRows = createSelector(selectAsignarUsuarioState, s => s.rows);
export const selectTotal = createSelector(selectAsignarUsuarioState, s => s.total);
export const selectLoading = createSelector(selectAsignarUsuarioState, s => s.loading);
export const selectHeaders = createSelector(selectAsignarUsuarioState, s => s.headers);
export const selectError = createSelector(selectAsignarUsuarioState, s => s.error ?? null);

// --- QUERY ---
export const selectQuery = createSelector(selectAsignarUsuarioState, s => s.query);
export const selectPage = createSelector(selectQuery, q => q.page);
export const selectPageSize = createSelector(selectQuery, q => q.pageSize);
export const selectSort = createSelector(selectQuery, q => q.sort ?? '');
export const selectDir = createSelector(selectQuery, q => q.dir ?? 'asc');
export const selectSearch = createSelector(selectQuery, q => q.search ?? '');
export const selectSucursalId = createSelector(selectQuery, q => q.entidadId ?? '');

// --- QUERY PARA API ---
export const selectQueryForApi = createSelector(selectQuery, q => ({
  entidadId: q.entidadId,
  page: q.page,
  pageSize: q.pageSize,
  sort: q.sort ?? undefined,
  dir: q.dir ?? 'asc',
  search: (q.search ?? '').trim() || undefined,
}));

export const selectUsuariosAsignadosByEntidad = createSelector(
  selectAsignarUsuarioState,
  s => s.usuariosAsignadosPorEntidad.data
);

export const selectUsuariosAsignadosByEntidadLoading = createSelector(
  selectAsignarUsuarioState,
  s => s.usuariosAsignadosPorEntidad.isLoading
);

export const selectUsuariosAsignadosByEntidadError = createSelector(
  selectAsignarUsuarioState,
  s => s.usuariosAsignadosPorEntidad.error ?? null
);

export const selectUsuariosAsignadosByEntidadTotal = createSelector(
  selectAsignarUsuarioState,
  s => s.usuariosAsignadosPorEntidad.total ?? null
);

export const selectModeUse = createSelector(
  selectAsignarUsuarioState,
  s => s.modeUse
);

export const selectIsSaving = createSelector(
  selectAsignarUsuarioState,
  s => s.isSaving
);
