import { createReducer, on } from '@ngrx/store';
import { TableHeader, TableQueryUsuarioAdministrador } from '../../../core/models/table.model';
import { AsignarUsuarioActions } from './asignarUsuario.action';
import { UsuarioAdministradorSucursal, UsuarioAdministradorSucursalListResponse } from '../domain/sucursal-usuarios.model';

export interface AsignarUsuarioState {
  rows: UsuarioAdministradorSucursal[];
  total: number;
  loading: boolean;
  error?: string | null;
  query: TableQueryUsuarioAdministrador; // reutilizamos con restauranteId
  headers: TableHeader[];
  isSaving: boolean;
  usuariosAsignadosPorEntidad: {
    total: number;
    error?: string | null;
    isLoading: boolean;
    data: UsuarioAdministradorSucursalListResponse[];
  };
  modeUse: 'sucursal' | 'negocio' | null;
}

const initialState: AsignarUsuarioState = {
  rows: [],
  total: 0,
  loading: false,
  error: null,
  query: { entidadId: '', page: 1, pageSize: 10, sort: '', dir: 'asc', search: '' },
  headers: [
    { label: 'Nombre', key: 'nombre', sortable: true, align: 'left' },
    { label: 'Apellidos', key: 'apellidos', sortable: true, align: 'left' },
    { label: 'Correo', key: 'correo', sortable: true, align: 'left' },
    { label: 'Acciones', sortable: false, align: 'center', width: 'w-24' },
  ],
  isSaving: false,
  usuariosAsignadosPorEntidad: {
    total: 0,
    isLoading: false,
    error: null,
    data: []
  },
  modeUse: null,
};

export const asignarUsuarioFeatureKey = 'AsignarUsuario';

export const asignarUsuarioReducer = createReducer(
  initialState,
  on(AsignarUsuarioActions.init, (s, { entidadId }) => ({
    ...s,
    query: { ...s.query, entidadId, page: 1 }
  })),
  
  on(AsignarUsuarioActions.changePage, (s, { page }) => ({ ...s, query: { ...s.query, page } })),
  on(AsignarUsuarioActions.changePageSize, (s, { pageSize }) => ({ ...s, query: { ...s.query, pageSize, page: 1 } })),
  on(AsignarUsuarioActions.changeSort, (s, { sort, dir }) => ({ ...s, query: { ...s.query, sort, dir, page: 1 } })),
  on(AsignarUsuarioActions.changeSearch, (s, { search }) => ({ ...s, query: { ...s.query, search, page: 1 } })),

  on(AsignarUsuarioActions.loadRequested, (s) => ({ ...s, loading: true, error: null })),
  on(AsignarUsuarioActions.loadSucceeded, (s, { data, total }) => ({ ...s, rows: data, total, loading: false })),
  on(AsignarUsuarioActions.loadFailed, (s, { error }) => ({ ...s, loading: false, error })),

  on(AsignarUsuarioActions.getAllUsuariosByEntidadId, (s) => ({
    ...s,
    usuariosAsignadosPorEntidad: {
      ...s.usuariosAsignadosPorEntidad,
      isLoading: true,
      error: null,
    },
  })),

  on(AsignarUsuarioActions.getAllUsuariosByEntidadIdSuccess, (s, { data, total }) => ({
    ...s,
    usuariosAsignadosPorEntidad: {
      total: total,
      isLoading: false,
      data,
    },
  })),

  on(AsignarUsuarioActions.getAllUsuariosByEntidadIdFailure, (s, { error }) => ({
    ...s,
    usuariosAsignadosPorEntidad: {
      ...s.usuariosAsignadosPorEntidad,
      isLoading: false,
      error: error
    },
  })),

  on(AsignarUsuarioActions.assignUsuariosList, (s, { user }) => {
    const currentData = s.usuariosAsignadosPorEntidad.data ?? [];

    const exist = currentData.some(x => x.usuario.id === user.usuario.id);
    if (exist) return s;

    return {
      ...s,
      usuariosAsignadosPorEntidad: {
        ...s.usuariosAsignadosPorEntidad,
        data: [...currentData, user],
        total: (s.usuariosAsignadosPorEntidad.total ?? 0) + 1,
      }
    };
  }),

  on(AsignarUsuarioActions.unassignUsuariosList, (s, { userId }) => {
    const currentData = s.usuariosAsignadosPorEntidad.data ?? [];

    const next = currentData.filter(x => x.usuario.id !== userId);

    return {
      ...s,
      usuariosAsignadosPorEntidad: {
        ...s.usuariosAsignadosPorEntidad,
        data: next,
        total: Math.max(0, (s.usuariosAsignadosPorEntidad.total ?? 0) - 1),
      }
    };
  }),
  on(AsignarUsuarioActions.changeModeUse, (s, { mode }) => ({
    ...s,
    modeUse: mode
  })),
  on(AsignarUsuarioActions.resetModeUse, (s) => ({
    ...s,
    modeUse: null
  })),

  on(AsignarUsuarioActions.asignar, (s) => ({
    ...s,
    isSaving: true
  })),
  on(AsignarUsuarioActions.asignarSuccess, (s) => ({
    ...s,
    isSaving: false
  })),
  on(AsignarUsuarioActions.asignarFailure, (s) => ({
    ...s,
    isSaving: false
  })),
);
