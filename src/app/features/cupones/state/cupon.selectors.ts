import { createFeatureSelector, createSelector } from '@ngrx/store';
import { cuponesFeatureKey, CuponesState } from './cupon.reducer';

export const selectCuponesState = createFeatureSelector<CuponesState>(cuponesFeatureKey);

export const selectRows = createSelector(selectCuponesState, s => s.rows);
export const selectTotal = createSelector(selectCuponesState, s => s.total);
export const selectLoading = createSelector(selectCuponesState, s => s.loading);
export const selectHeaders = createSelector(selectCuponesState, s => s.headers);
export const selectListError = createSelector(selectCuponesState, s => s.listError ?? null);
export const selectIsSaving = createSelector(selectCuponesState, s => s.isSaving ?? false);
export const selectIsLoadingForm = createSelector(selectCuponesState, s => s.isLoadingForm);
export const selectForm = createSelector(selectCuponesState, s => s.form ?? null);
export const selectFormError = createSelector(selectCuponesState, s => s.formError ?? null);
export const selectIsGeneratingCoupons = createSelector(selectCuponesState, s => s.isGeneratingCoupons ?? false);
export const selectCuponesError = createSelector(selectCuponesState, s => s.cuponesError ?? null);
export const selectIsDeletingCupon = createSelector(selectCuponesState, s => s.isDeletingCupon ?? false);

export const selectQuery = createSelector(selectCuponesState, s => s.query);
export const selectPage = createSelector(selectQuery, q => q.page);

export const selectNegocioIdFromQuery = createSelector(
  selectQuery, 
  q => q.negocioId
);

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
  negocioId: q.negocioId,
  page: q.page,
  pageSize: q.pageSize,
  sort: q.sort ?? undefined,
  dir: q.dir ?? 'asc',
  search: (q.search ?? '').trim() || undefined,
}));

export const selectCuponesPorCampania = createSelector(selectCuponesState, s => s.cuponesPorCampania);
export const selectTotalCuponesCampania = createSelector(selectCuponesState, s => s.totalCuponesCampania);
export const selectLoadingCuponesCampania = createSelector(selectCuponesState, s => s.loadingCuponesCampania);
export const selectCampaniaIdActual = createSelector(selectCuponesState, s => s.campaniaIdActual);
export const selectPageCampania = createSelector(selectCuponesState, s => s.pageCampania);
export const selectPageSizeCampania = createSelector(selectCuponesState, s => s.pageSizeCampania);

export const selectTiposDescuento = createSelector(
  selectCuponesState,
  (s) => s.tiposDescuento
);