import { createReducer, on } from '@ngrx/store';
import { TableStateCategoria } from '../../../core/models';
import { Categoria } from '../domain/categoria.model';
import { CategoriasActions } from './categoria.action';

export type CategoriasState = TableStateCategoria<Categoria>;

const initialState: CategoriasState = {
  rows: [],
  total: 0,
  loading: false,
  error: null,
  query: { page: 1, pageSize: 10, sort: '', dir: 'asc', search: '', includeInactive: false },
  headers: [
    { label: 'Nombre', key: 'nombre', sortable: true, align: 'left' },
    { label: 'Descripción', key: 'descripcion', sortable: true, align: 'left' },
    { label: 'Orden', key: 'orden', sortable: true, align: 'right', width: 'w-24' },
    { label: 'Estado', key: 'activo', sortable: true, align: 'left', width: 'w-28' },
    { label: 'Acciones', sortable: false, align: 'left', width: 'w-32' },
  ],
  isSaving: false,
  form: null,
  isLoadingForm: false,
};

export const categoriasFeatureKey = 'categorias';

export const categoriasReducer = createReducer(
  initialState,

  on(CategoriasActions.init, (state) => ({
    ...state,
    query: { ...state.query, page: 1 },
  })),
  on(CategoriasActions.changePage, (state, { page }) => ({
    ...state,
    query: { ...state.query, page },
  })),
  on(CategoriasActions.changePageSize, (state, { pageSize }) => ({
    ...state,
    query: { ...state.query, pageSize, page: 1 },
  })),
  on(CategoriasActions.changeSort, (state, { sort, dir }) => ({
    ...state,
    query: { ...state.query, sort, dir, page: 1 },
  })),
  on(CategoriasActions.changeSearch, (state, { search }) => ({
    ...state,
    query: { ...state.query, search, page: 1 },
  })),
  on(CategoriasActions.toggleIncludeInactive, (state, { includeInactive }) => ({
    ...state,
    query: { ...state.query, includeInactive, page: 1 },
  })),

  on(CategoriasActions.loadRequested, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(CategoriasActions.loadSucceeded, (state, { data, total }) => ({
    ...state,
    rows: data,
    total,
    loading: false,
  })),
  on(CategoriasActions.loadFailed, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(CategoriasActions.create, (state) => ({
    ...state,
    isSaving: true,
  })),
  on(CategoriasActions.createSuccess, (state) => ({
    ...state,
    isSaving: false,
    form: null,
  })),
  on(CategoriasActions.createFailure, (state) => ({
    ...state,
    isSaving: false,
  })),

  on(CategoriasActions.update, (state) => ({
    ...state,
    isSaving: true,
  })),
  on(CategoriasActions.updateSuccess, (state) => ({
    ...state,
    isSaving: false,
    form: null,
  })),
  on(CategoriasActions.updateFailure, (state) => ({
    ...state,
    isSaving: false,
  })),

  on(CategoriasActions.getOne, (state) => ({
    ...state,
    isLoadingForm: true,
    form: null,
  })),
  on(CategoriasActions.getOneSuccess, (state, { entity }) => ({
    ...state,
    isLoadingForm: false,
    form: entity,
  })),
  on(CategoriasActions.clearForm, (state) => ({
    ...state,
    isLoadingForm: false,
    form: null,
  }))
);
