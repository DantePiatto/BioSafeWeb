// restaurants.reducer.ts
import { createFeature, createReducer, on } from '@ngrx/store';
import { TableStateNegocio } from '../../../core/models';
import { NegocioResponse } from '../domain/negocio.model';
import { NegociosActions } from './negocios.action';

export type RestaurantsState = TableStateNegocio<NegocioResponse>;

const initialState: RestaurantsState = {
  rows: [],
  total: 0,
  loading: false,
  error: null,
  query: { page: 1, pageSize: 10, sort: '', dir: 'asc', search: '', },
  headers: [
    { label: 'Negocio', key: 'nombre', sortable: true, align: 'left' },
    { label: 'Descripción', key: 'descripcion', sortable: true, align: 'left' },
    { label: 'Tiempo', key: 'tiempoEntrega', sortable: true, align: 'right', width: 'w-32' },
    { label: 'Estado', key: 'activo', sortable: true, align: 'left', width: 'w-32' },
    { label: 'Acciones', key: 'activo', sortable: false, align: 'left', width: 'w-32' },
  ],
  isSaving: false,
  form: null,
  isLoadingForm: false,
  tipoNegocio: {
      isLoading: true,
      items: []
  }
};

export const restaurantsFeatureKey = 'restaurants';

export const restaurantReducer = createReducer(
  initialState,

  on(NegociosActions.changePage, (s, { page }) => ({ ...s, query: { ...s.query, page } })),
  on(NegociosActions.changePageSize, (s, { pageSize }) => ({
    ...s,
    query: { ...s.query, pageSize, page: 1 }      // resetea a página 1
  })),
  on(NegociosActions.changeSort, (s, { sort, dir }) => ({
    ...s,
    query: { ...s.query, sort, dir, page: 1 }
  })),
  on(NegociosActions.changeSearch, (s, { search }) => ({
    ...s,
    query: { ...s.query, search, page: 1 }
  })),

  on(NegociosActions.loadRequested, (s) => ({ ...s, loading: true, error: null })),
  on(NegociosActions.loadSucceeded, (s, { data, total }) => ({ ...s, rows: data, total, loading: false })),
  on(NegociosActions.loadFailed, (s, { error }) => ({ ...s, loading: false, error })),
  on(NegociosActions.create, (s,) => ({
    ...s,
    isSaving: true
  })),
  on(NegociosActions.createSuccess, (s,) => ({
    ...s,
    isSaving: false,
    form: null
  })),
  on(NegociosActions.createFailure, (s,) => ({
    ...s,
    isSaving: false
  })),
  on(NegociosActions.update, (s,) => ({
    ...s,
    isSaving: true
  })),
  on(NegociosActions.updateSuccess, (s,) => ({
    ...s,
    isSaving: false,
    form: null
  })),
  on(NegociosActions.updateFailure, (s,) => ({
    ...s,
    isSaving: false
  })),
  on(NegociosActions.getOne, (s,) => ({
    ...s,
    isLoadingForm: true,
    form: null
  })),
  on(NegociosActions.getOneSuccess, (s, { entity }) => ({
    ...s,
    isLoadingForm: false,
    form: entity
  })),
  on(NegociosActions.clearForm, (s,) => ({
    ...s,
    isLoadingForm: false,
    form: null
  })),
  on(NegociosActions.getTipoNegocio, (s,) => ({
      ...s,
      tipoNegocio: {
          isLoading: true,
          items: []
      }
  })),
  on(NegociosActions.getTipoNegocioSuccess, (s, { parametrosList }) => ({
      ...s,
      tipoNegocio: {
          isLoading: false,
          items: parametrosList
      }
  })),
);
