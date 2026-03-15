import { createFeatureSelector, createSelector } from '@ngrx/store';
import { clientesFeatureKey, ClientesState } from './clientes.reducer';

export const selectClientesState = createFeatureSelector<ClientesState>(clientesFeatureKey);

export const selectRows = createSelector(selectClientesState, state => state.rows);
export const selectTotal = createSelector(selectClientesState, state => state.total);
export const selectLoading = createSelector(selectClientesState, state => state.loading);
export const selectHeaders = createSelector(selectClientesState, state => state.headers);
export const selectError = createSelector(selectClientesState, state => state.error ?? null);

export const selectQuery = createSelector(selectClientesState, state => state.query);
export const selectPage = createSelector(selectQuery, q => q.page);
export const selectPageSize = createSelector(selectQuery, q => q.pageSize);
export const selectSort = createSelector(selectQuery, q => q.sort);
export const selectDir = createSelector(selectQuery, q => q.dir ?? 'asc');
export const selectSearch = createSelector(selectQuery, q => q.search ?? '');

export const selectQueryForApi = createSelector(selectQuery, query => ({
  page: query.page,
  pageSize: query.pageSize,
  sort: query.sort ?? undefined,
  dir: query.dir ?? 'asc',
  search: (query.search ?? '').trim() || undefined,
}));
