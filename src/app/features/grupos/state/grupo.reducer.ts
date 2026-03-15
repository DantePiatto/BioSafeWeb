import { createReducer, on } from '@ngrx/store';
import { TableStateCategoria } from '../../../core/models';
import { Grupo } from '../domain/grupo.model';
import { GruposActions } from './grupo.action';
import { Parametro } from '../../../core/models/parametro.model';

export interface GruposState extends TableStateCategoria<Grupo> {
  tiposSeleccion: {
    loading: boolean;
    items: Parametro[];
  };
}

const initialState: GruposState = {
  rows: [],
  total: 0,
  loading: false,
  error: null,
  query: { page: 1, pageSize: 10, sort: '', dir: 'asc', search: '', includeInactive: false },
  headers: [
    { label: 'Nombre', key: 'nombre', sortable: true, align: 'left' },
    { label: 'Min', key: 'minSel', sortable: true, align: 'center', width: 'w-20' },
    { label: 'Max', key: 'maxSel', sortable: true, align: 'center', width: 'w-20' },
    { label: 'Requerido', key: 'requerido', sortable: true, align: 'center', width: 'w-28' },
    { label: 'Estado', key: 'activo', sortable: true, align: 'center', width: 'w-28' },
    { label: 'Acciones', sortable: false, align: 'left', width: 'w-32' },
  ],
  isSaving: false,
  form: null,
  isLoadingForm: false,
  tiposSeleccion: {
    loading: false,
    items: []
  }
};

export const gruposFeatureKey = 'grupos';

export const gruposReducer = createReducer(
  initialState,

  on(GruposActions.init, (state) => ({
    ...state,
    query: { ...state.query, page: 1 },
  })),
  on(GruposActions.changePage, (state, { page }) => ({
    ...state,
    query: { ...state.query, page },
  })),
  on(GruposActions.changePageSize, (state, { pageSize }) => ({
    ...state,
    query: { ...state.query, pageSize, page: 1 },
  })),
  on(GruposActions.changeSort, (state, { sort, dir }) => ({
    ...state,
    query: { ...state.query, sort, dir, page: 1 },
  })),
  on(GruposActions.changeSearch, (state, { search }) => ({
    ...state,
    query: { ...state.query, search, page: 1 },
  })),
  on(GruposActions.toggleIncludeInactive, (state, { includeInactive }) => ({
    ...state,
    query: { ...state.query, includeInactive, page: 1 },
  })),

  on(GruposActions.loadRequested, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(GruposActions.loadSucceeded, (state, { data, total }) => ({
    ...state,
    rows: data,
    total,
    loading: false,
  })),
  on(GruposActions.loadFailed, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(GruposActions.create, (state) => ({
    ...state,
    isSaving: true,
  })),
  on(GruposActions.createSuccess, (state) => ({
    ...state,
    isSaving: false,
    form: null,
  })),
  on(GruposActions.createFailure, (state) => ({
    ...state,
    isSaving: false,
  })),

  on(GruposActions.update, (state) => ({
    ...state,
    isSaving: true,
  })),
  on(GruposActions.updateSuccess, (state) => ({
    ...state,
    isSaving: false,
    form: null,
  })),
  on(GruposActions.updateFailure, (state) => ({
    ...state,
    isSaving: false,
  })),

  on(GruposActions.getOne, (state) => ({
    ...state,
    isLoadingForm: true,
    form: null,
  })),
  on(GruposActions.getOneSuccess, (state, { entity }) => ({
    ...state,
    isLoadingForm: false,
    form: entity,
  })),
  on(GruposActions.clearForm, (state) => ({
    ...state,
    isLoadingForm: false,
    form: null,
  })),

  on(GruposActions.getTipoSeleccion, (state) => ({
    ...state,
    tiposSeleccion: {
      ...state.tiposSeleccion,
      loading: true
    }
  })),
  on(GruposActions.getTipoSeleccionSuccess, (state, { parametrosList }) => ({
    ...state,
    tiposSeleccion: {
      loading: false,
      items: parametrosList
    }
  })),
  on(GruposActions.getTipoSeleccionFailure, (state) => ({
    ...state,
    tiposSeleccion: {
      ...state.tiposSeleccion,
      loading: false
    }
  }))
)