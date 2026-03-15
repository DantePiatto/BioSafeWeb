import { createFeatureSelector, createSelector } from '@ngrx/store';
import { GrupoPaginationRequest } from '../domain/grupo.model';
import { gruposFeatureKey, GruposState } from './grupo.reducer';

export const selectGruposState = createFeatureSelector<GruposState>(gruposFeatureKey);

export const selectRows = createSelector(selectGruposState, state => state.rows);
export const selectTotal = createSelector(selectGruposState, state => state.total);
export const selectLoading = createSelector(selectGruposState, state => state.loading);
export const selectHeaders = createSelector(selectGruposState, state => state.headers);
export const selectError = createSelector(selectGruposState, state => state.error ?? null);
export const selectIsSaving = createSelector(selectGruposState, state => state.isSaving);
export const selectIsLoadingForm = createSelector(selectGruposState, state => state.isLoadingForm);
export const selectForm = createSelector(selectGruposState, state => state.form);
export const selectTiposSeleccion = createSelector(selectGruposState, state => state.tiposSeleccion.items);
export const selectTiposSeleccionLoading = createSelector(selectGruposState, state => state.tiposSeleccion.loading);

export const selectQuery = createSelector(selectGruposState, state => state.query);
export const selectPage = createSelector(selectQuery, q => q.page);
export const selectPageSize = createSelector(selectQuery, q => q.pageSize);
export const selectSort = createSelector(selectQuery, q => q.sort);
export const selectDir = createSelector(selectQuery, q => q.dir ?? 'asc');
export const selectSearch = createSelector(selectQuery, q => q.search ?? '');
export const selectIncludeInactive = createSelector(selectQuery, q => q.includeInactive ?? false);

export const selectQueryForApi = createSelector(selectQuery, (query): GrupoPaginationRequest => {
  const negocioId = localStorage.getItem('idNegocio');
  return {
    page: query.page,
    pageSize: query.pageSize,
    sort: query.sort ?? undefined,
    dir: query.dir ?? 'asc',
    search: (query.search ?? '').trim() || undefined,
    includeInactive: query.includeInactive,
    negocioId: negocioId ?? undefined,
  };
});
