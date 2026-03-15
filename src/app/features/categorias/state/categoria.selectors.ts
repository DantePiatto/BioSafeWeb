import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TableQueryCategoria } from '../../../core/models';
import { categoriasFeatureKey, CategoriasState } from './categoria.reducer';

export const selectCategoriasState = createFeatureSelector<CategoriasState>(categoriasFeatureKey);

export const selectRows = createSelector(selectCategoriasState, state => state.rows);
export const selectTotal = createSelector(selectCategoriasState, state => state.total);
export const selectLoading = createSelector(selectCategoriasState, state => state.loading);
export const selectHeaders = createSelector(selectCategoriasState, state => state.headers);
export const selectError = createSelector(selectCategoriasState, state => state.error ?? null);
export const selectIsSaving = createSelector(selectCategoriasState, state => state.isSaving);
export const selectIsLoadingForm = createSelector(selectCategoriasState, state => state.isLoadingForm);
export const selectForm = createSelector(selectCategoriasState, state => state.form);

export const selectQuery = createSelector(selectCategoriasState, state => state.query);
export const selectPage = createSelector(selectQuery, q => q.page);
export const selectPageSize = createSelector(selectQuery, q => q.pageSize);
export const selectSort = createSelector(selectQuery, q => q.sort);
export const selectDir = createSelector(selectQuery, q => q.dir ?? 'asc');
export const selectSearch = createSelector(selectQuery, q => q.search ?? '');
export const selectIncludeInactive = createSelector(selectQuery, q => q.includeInactive ?? false);

export const selectQueryForApi = createSelector(selectQuery, (query): TableQueryCategoria => ({
  page: query.page,
  pageSize: query.pageSize,
  sort: query.sort ?? undefined,
  dir: query.dir ?? 'asc',
  search: (query.search ?? '').trim() || undefined,
  includeInactive: query.includeInactive,
}));
