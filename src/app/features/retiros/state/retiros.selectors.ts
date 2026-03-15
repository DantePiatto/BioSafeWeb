import { createFeatureSelector, createSelector } from '@ngrx/store';
import { retirosFeatureKey, RetirosState } from './retiros.reducer';

export const selectRetirosState = createFeatureSelector<RetirosState>(retirosFeatureKey);

export const selectRows = createSelector(selectRetirosState, (state) => state.rows);
export const selectTotal = createSelector(selectRetirosState, (state) => state.total);
export const selectLoading = createSelector(selectRetirosState, (state) => state.loading);
export const selectHeaders = createSelector(selectRetirosState, (state) => state.headers);
export const selectError = createSelector(selectRetirosState, (state) => state.error ?? null);

export const selectQuery = createSelector(selectRetirosState, (state) => state.query);
export const selectPage = createSelector(selectQuery, (query) => query.page);
export const selectPageSize = createSelector(selectQuery, (query) => query.pageSize);
export const selectEstado = createSelector(selectQuery, (query) => query.estado ?? null);
export const selectRepartidorId = createSelector(selectQuery, (query) => query.repartidorId ?? null);
export const selectDesde = createSelector(selectQuery, (query) => query.desde ?? null);
export const selectHasta = createSelector(selectQuery, (query) => query.hasta ?? null);

export const selectFilters = createSelector(selectQuery, (query) => ({
  estado: query.estado ?? null,
  repartidorId: query.repartidorId ?? null,
  desde: query.desde ?? null,
  hasta: query.hasta ?? null,
}));

export const selectQueryForApi = createSelector(selectQuery, (query) => ({
  page: query.page,
  pageSize: query.pageSize,
  estado: query.estado ?? undefined,
  repartidorId: (query.repartidorId ?? '').trim() || undefined,
  desde: query.desde || undefined,
  hasta: query.hasta || undefined,
}));

export const selectRepartidores = createSelector(
  selectRetirosState,
  (state) => state.repartidores
);

export const selectRepartidoresLoading = createSelector(
  selectRetirosState,
  (state) => state.repartidoresLoading
);

export const selectDetalle = createSelector(
  selectRetirosState,
  (state) => state.detalle
);

export const selectDetalleLoading = createSelector(
  selectRetirosState,
  (state) => state.detalleLoading
);

export const selectDetalleError = createSelector(
  selectRetirosState,
  (state) => state.detalleError
);

export const selectAprobarLoading = createSelector(
  selectRetirosState,
  (state) => state.aprobarLoading
);

export const selectRechazarLoading = createSelector(
  selectRetirosState,
  (state) => state.rechazarLoading
);

