import { createFeature, createReducer, on } from '@ngrx/store';
import { TableHeader, TableQuery, TableQueryProducto } from '@core/models/table.model';
import { Sucursal } from '../../domain/sucursal.model';
import { SucursalesActions } from './sucursal.action';
import { UsuarioAdministradorSucursal } from '@features/asignarUsuario/domain/sucursal-usuarios.model';

export interface SucursalesState {
  rows: Sucursal[];
  total: number;
  loading: boolean;
  error?: string | null;
  query: TableQueryProducto; // reutilizamos con restauranteId
  adminSucursal: {
    rows: UsuarioAdministradorSucursal[];
    total: number;
    loading: boolean;
    error?: string | null;
    query: TableQuery;
    headers: TableHeader[];
  };
  headers: TableHeader[];
  isSaving: boolean;
  form: Sucursal | null;
  isLoadingForm: boolean;
}

const initialState: SucursalesState = {
  rows: [],
  total: 0,
  loading: false,
  error: null,
  query: { restauranteId: '', page: 1, pageSize: 10, sort: '', dir: 'asc', search: '' },
  headers: [
    { label: 'Nombre', key: 'nombre', sortable: true, align: 'left' },
    { label: 'Dirección', key: 'direccion', sortable: true, align: 'left' },
    { label: 'Teléfono', key: 'telefono', sortable: false, align: 'left', width: 'w-40' },
    { label: 'Negocio', key: 'negocio', sortable: false, align: 'left', width: 'w-40' },
    { label: 'Estado', key: 'activo', sortable: true, align: 'left', width: 'w-28' },
    { label: 'Acciones', sortable: false, align: 'left', width: 'w-28' },
  ],
  isSaving: false,
  form: null,
  isLoadingForm: false,

  adminSucursal: {
    rows: [],
    total: 0,
    loading: false,
    error: null,
    query: {page: 1, pageSize: 10, sort: '', dir: 'asc', search: ''},
    headers: [
      { label: 'Nombre', key: 'nombre', sortable: true, align: 'left' },
      { label: 'Correo', key: 'correo', sortable: true, align: 'left' },
      { label: 'Rol', key: 'rol', sortable: false, align: 'left', width: 'w-40' },
      { label: 'Estado', key: 'actikvo', sortable: false, align: 'center', width: 'w-32' },
      { label: 'Acciones', sortable: false, align: 'center', width: 'w-24' },
    ],
  }
};

export const sucursalesFeatureKey = 'sucursales';

export const sucursalesReducer = createReducer(
  initialState,
  on(SucursalesActions.init, (s, { restauranteId }) => ({
    ...s,
    query: { ...s.query, restauranteId, page: 1 }
  })),
  on(SucursalesActions.changePage, (s, { page }) => ({ ...s, query: { ...s.query, page } })),
  on(SucursalesActions.changePageSize, (s, { pageSize }) => ({ ...s, query: { ...s.query, pageSize, page: 1 } })),
  on(SucursalesActions.changeSort, (s, { sort, dir }) => ({ ...s, query: { ...s.query, sort, dir, page: 1 } })),
  on(SucursalesActions.changeSearch, (s, { search }) => ({ ...s, query: { ...s.query, search, page: 1 } })),

  on(SucursalesActions.loadRequested, (s) => ({ ...s, loading: true, error: null })),
  on(SucursalesActions.loadSucceeded, (s, { data, total }) => ({ ...s, rows: data, total, loading: false })),
  on(SucursalesActions.loadFailed, (s, { error }) => ({ ...s, loading: false, error })),

  on(SucursalesActions.getOne, (s) => ({ ...s, isLoadingForm: true, form: null })),
  on(SucursalesActions.getOneSuccess, (s, { entity }) => ({ ...s, isLoadingForm: false, form: entity })),
  on(SucursalesActions.clearForm, (s) => ({ ...s, isLoadingForm: false, form: null })),

  //
  on(SucursalesActions.changePageAdminSucursal, (s, { page }) => ({
    ...s, adminSucursal: { ...s.adminSucursal, query: { ...s.adminSucursal.query, page } }
  })),

  on(SucursalesActions.changePageSizeAdminSucursal, (s, { pageSize }) => ({
    ...s, adminSucursal: { ...s.adminSucursal, query: { ...s.adminSucursal.query, pageSize, page: 1 } }
  })),

  on(SucursalesActions.changeSearchAdminSucursal, (s, { search }) => ({
    ...s, adminSucursal: { ...s.adminSucursal, query: { ...s.adminSucursal.query, search, page: 1 } }
  })),
);


