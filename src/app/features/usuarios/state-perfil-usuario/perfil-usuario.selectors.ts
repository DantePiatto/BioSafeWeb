import { createFeatureSelector, createSelector } from "@ngrx/store";
import { perfilUsuarioFeatureKey, PerfilUsuarioState } from "./perfil-usuario.reducer";

export const selectPerfilUsuarioState =
  createFeatureSelector<PerfilUsuarioState>(perfilUsuarioFeatureKey);

export const selectUserPerfil = createSelector(selectPerfilUsuarioState, s => s.user);
export const selectIsSavingPerfil = createSelector(selectPerfilUsuarioState, s => s.isSaving);
export const selectIsLoadingPerfil = createSelector(selectPerfilUsuarioState, s => s.isLoading);

export const selectTipoSexoPerfil = createSelector(
  selectPerfilUsuarioState,
  s => s.tipoSexo
);
