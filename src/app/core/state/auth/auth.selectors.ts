import { createFeatureSelector, createSelector } from '@ngrx/store';
import { authFeatureKey, AuthState } from './auth.reducer';
import { getNoAuthRole, isNoAuthEnabled } from '../../config/auth-mode';


export const selectAuthState = createFeatureSelector<AuthState>(authFeatureKey);

export const selectUser = createSelector(
  selectAuthState,
  (state) => state.user
);

export const selectToken = createSelector(
  selectAuthState,
  (state) => state.token
);

export const selectIsAuthenticated = createSelector(
  selectAuthState,
  (state) => isNoAuthEnabled() || state.isAuthenticated
);

export const selectLoading = createSelector(
  selectAuthState,
  (state) => state.loading
);

export const selectAuthError = createSelector(
  selectAuthState,
  (state) => state.error
);

export const selectAuthLoaded = createSelector(
  selectAuthState,
  (state) => isNoAuthEnabled() || state.loaded
);

export const selectAuthRestoring = createSelector(selectAuthState, s => s.restoring);

export const selectRoleId = createSelector(
  selectAuthState,
  (state) => state.roleId ?? (isNoAuthEnabled() ? getNoAuthRole() : null)
);
