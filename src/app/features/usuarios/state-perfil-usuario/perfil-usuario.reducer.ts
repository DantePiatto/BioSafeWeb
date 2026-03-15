import { createReducer, on } from "@ngrx/store";
import { PerfilUsuarioActions } from "./perfil-usuario.actions";
import { Usuario } from "..";
import { Parametro } from "../../../core/models/parametro.model";

export interface PerfilUsuarioState {
  user: Usuario | null;
  isLoading: boolean;
  isSaving: boolean;

  tipoSexo: {
    isLoading: boolean;
    items: Parametro[];
  };

  error: string | null;
}

export const perfilUsuarioFeatureKey = 'perfilUsuario';

const initialState: PerfilUsuarioState = {
  user: null,
  isLoading: false,
  isSaving: false,
  error: null,

  tipoSexo: {
    isLoading: true,
    items: []
  }
};

export const perfilUsuarioReducer = createReducer(
  initialState,

  on(PerfilUsuarioActions.loadUserSuccess, (s, { user }) => ({
    ...s,
    user,
    isLoading: false,
    error: null
  })),

  on(PerfilUsuarioActions.loadUserFailure, (s, { error }) => ({
    ...s,
    isLoading: false,
    error
  })),

  on(PerfilUsuarioActions.updatePerfil, (s) => ({
    ...s,
    isSaving: true
  })),

  on(PerfilUsuarioActions.updatePerfilSuccess, (s, ) => ({
    ...s,
    isSaving: false,
  })),

  on(PerfilUsuarioActions.updatePerfilFailure, (s, { message }) => ({
    ...s,
    isSaving: false,
    error: message ?? 'Error actualizando perfil'
  })),

  on(PerfilUsuarioActions.getTipoSexo, (s) => ({
    ...s,
    tipoSexo: {
      isLoading: true,
      items: []
    }
  })),

  on(PerfilUsuarioActions.getTipoSexoSuccess, (s, { parametrosList }) => ({
    ...s,
    tipoSexo: {
      isLoading: false,
      items: parametrosList
    }
  }))
);
