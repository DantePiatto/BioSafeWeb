import { createFeatureSelector, createSelector } from '@ngrx/store';
import { administradoresFeatureKey, AdministradoresState } from './administrador.reducer';

export const selectAdministradoresState = createFeatureSelector<AdministradoresState>(administradoresFeatureKey);

export const selectRows = createSelector(selectAdministradoresState, s => s.rows);
export const selectTotal = createSelector(selectAdministradoresState, s => s.total);
export const selectLoading = createSelector(selectAdministradoresState, s => s.loading);
export const selectHeaders = createSelector(selectAdministradoresState, s => s.headers);
export const selectIsSaving = createSelector(selectAdministradoresState, s => s.isSaving);
export const selectForm = createSelector(selectAdministradoresState, s => s.form);
export const selectIsLoadingForm = createSelector(selectAdministradoresState, s => s.isLoadingForm);
export const selectQuery = createSelector(selectAdministradoresState, s => s.query);
export const selectPage = createSelector(selectQuery, q => q.page ?? 1);
export const selectPageSize = createSelector(selectQuery, q => q.pageSize ?? 10);
export const selectSort = createSelector(selectQuery, q => q.sort ?? '');
export const selectDir = createSelector(selectQuery, q => q.dir ?? 'asc');
export const selectSearch = createSelector(selectQuery, q => q.search ?? '');
export const selectTipoSexo      = createSelector(selectAdministradoresState, s => s.tipoSexo);
