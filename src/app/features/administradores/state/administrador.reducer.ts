import { createReducer, on } from '@ngrx/store';
import { TableHeader, TableStateAdministrador } from '@core/models';
import { Administrador } from '../../../features/administradores/domain/administrador.model';
import { AdministradoresActions } from './administrador.action';

export type AdministradoresState = TableStateAdministrador<Administrador>;

const headers: TableHeader[] = [
  { label: 'Nombre', key: 'nombres', sortable: true, align: 'left' },
  { label: 'Contacto', key: 'correo', sortable: true, align: 'left' },
  { label: 'Rol', key: 'rol', sortable: true, align: 'left' },
  { label: 'Estado', key: 'activo', sortable: true, align: 'center', width: 'w-32' },
  { label: 'Acciones', sortable: false, align: 'center', width: 'w-44' },
];

const initialState: AdministradoresState = {
  rows: [],
  total: 0,
  loading: false,
  error: null,
  query: { page: 1, pageSize: 10, sort: '', dir: 'asc', search: '' },
  headers,
  isSaving: false,
  form: null,
  isLoadingForm: false,
  tipoSexo: {
    isLoading: true,
    items: []
  }
};

export const administradoresFeatureKey = 'administradores';

export const administradoresReducer = createReducer(
  initialState,
  on(AdministradoresActions.init, (state, payload) => ({
    ...state,
    query: {
      page: payload.page ?? state.query.page ?? 1,
      pageSize: payload.pageSize ?? state.query.pageSize ?? 10,
      sort: payload.sort ?? state.query.sort,
      dir: payload.dir ?? state.query.dir ?? 'asc',
      search: payload.search ?? state.query.search ?? '',
    },
  })),
  on(AdministradoresActions.changePage, (state, { page }) => ({
    ...state,
    query: { ...state.query, page },
  })),
  on(AdministradoresActions.changePageSize, (state, { pageSize }) => ({
    ...state,
    query: { ...state.query, pageSize, page: 1 },
  })),
  on(AdministradoresActions.changeSort, (state, { sort, dir }) => ({
    ...state,
    query: { ...state.query, sort, dir, page: 1 },
  })),
  on(AdministradoresActions.changeSearch, (state, { search }) => ({
    ...state,
    query: { ...state.query, search, page: 1 },
  })),

  on(AdministradoresActions.loadRequested, state => ({ ...state, loading: true, error: null })),
  on(AdministradoresActions.loadSucceeded, (state, { data, total }) => ({
    ...state,
    rows: data,
    total,
    loading: false,
  })),
  on(AdministradoresActions.loadFailed, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(
    AdministradoresActions.register,
    AdministradoresActions.update,
    state => ({ ...state, isSaving: true })
  ),
  on(
    AdministradoresActions.registerSuccess,
    AdministradoresActions.registerFailure,
    AdministradoresActions.updateSuccess,
    AdministradoresActions.updateFailure,
    state => ({ ...state, isSaving: false })
  ),
  on(AdministradoresActions.getOne, state => ({
    ...state,
    isLoadingForm: true,
    form: null,
  })),
  on(AdministradoresActions.getOneSuccess, (state, { entity }) => ({
    ...state,
    isLoadingForm: false,
    form: entity,
  })),
  on(AdministradoresActions.getOneFailure, state => ({
    ...state,
    isLoadingForm: false,
  })),
  on(AdministradoresActions.clearForm, state => ({
    ...state,
    form: null,
    isLoadingForm: false,
  })),
  on(AdministradoresActions.getTipoSexo, (s,) => ({
    ...s,
    tipoSexo: {
      isLoading: true,
      items: []
    }
  })),
  on(AdministradoresActions.getTipoSexoSuccess, (s, { parametrosList }) => ({
    ...s,
    tipoSexo: {
      isLoading: false,
      items: parametrosList
    }
  })),
  on(
    AdministradoresActions.changePassword,
    state => ({ ...state, isSaving: true })
  ),

  on(
    AdministradoresActions.changePasswordSuccess,
    AdministradoresActions.changePasswordFailure,
    state => ({ ...state, isSaving: false })
  ),
);
