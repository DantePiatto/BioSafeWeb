import { createFeature, createReducer, on } from '@ngrx/store';
import { TableStateProducto } from '../../../core/models';
import { Producto } from '../domain/producto.model';
import { ProductosActions, SucursalItem } from './producto.action';
import { ProductoGrupo } from '../domain/producto-grupo.model';

export interface ProductosState extends TableStateProducto<Producto> {
  sucursales: {
    isLoading: boolean;
    items: SucursalItem[];
  };
  gruposModificadores: {
    isLoading: boolean;
    isSaving: boolean;
    items: ProductoGrupo[];
  };
}

const initialState: ProductosState = {
  rows: [],
  total: 0,
  loading: false,
  error: null,
  query: { restauranteId: '', page: 1, pageSize: 10, sort: '', dir: 'asc', search: '', },
  headers: [
    { label: 'Nombre', key: 'nombre', sortable: true, align: 'left' },
    { label: 'Descripcion', key: 'descripcion', sortable: true, align: 'left' },
    { label: 'Categoria', key: 'categoriaId', sortable: true, align: 'right' },
    { label: 'Sucursal', key: 'sucursal', sortable: true, align: 'right' },
    { label: 'Precio', key: 'precio', sortable: true, align: 'right', width: 'w-32' },
    { label: 'Estado', key: 'activo', sortable: true, align: 'left', width: 'w-32' },
    { label: 'Acciones', key: 'activo', sortable: false, align: 'left', width: 'w-32' },
  ],
  isSaving: false,
  form: null,
  isLoadingForm: false,
  tipoCategoriasProductos: {
      isLoading: true,
      items: []
  },
  sucursales: {
    isLoading: false,
    items: []
  },
  gruposModificadores: {
    isLoading: false,
    isSaving: false,
    items: []
  }
};

export const productosFeatureKey = 'productos';

export const productosReducer = createReducer(
  initialState,
  on(ProductosActions.init, (s, { restauranteId }) => ({
    ...s,
    query: { ...s.query, restauranteId, page: 1 }
  })),
  on(ProductosActions.changePage, (s, { page }) => ({ ...s, query: { ...s.query, page } })),
  on(ProductosActions.changePageSize, (s, { pageSize }) => ({
    ...s,
    query: { ...s.query, pageSize, page: 1 }      // resetea a página 1
  })),
  on(ProductosActions.changeSort, (s, { sort, dir }) => ({
    ...s,
    query: { ...s.query, sort, dir, page: 1 }
  })),
  on(ProductosActions.changeSearch, (s, { search }) => ({
    ...s,
    query: { ...s.query, search, page: 1 }
  })),

  on(ProductosActions.loadRequested, (s) => ({ ...s, loading: true, error: null })),
  on(ProductosActions.loadSucceeded, (s, { data, total }) => ({ ...s, rows: data, total: total ?? 0 , loading: false })),
  on(ProductosActions.loadFailed, (s, { error }) => ({ ...s, loading: false, error })),
  on(ProductosActions.create, (s,) => ({
    ...s,
    isSaving: true
  })),
  on(ProductosActions.createSuccess, (s,) => ({
    ...s,
    isSaving: false,
    form: null
  })),
  on(ProductosActions.createFailure, (s,) => ({
    ...s,
    isSaving: false
  })),
  on(ProductosActions.update, (s,) => ({
    ...s,
    isSaving: true
  })),
  on(ProductosActions.updateSuccess, (s,) => ({
    ...s,
    isSaving: false,
    form: null
  })),
  on(ProductosActions.updateFailure, (s,) => ({
    ...s,
    isSaving: false
  })),
  on(ProductosActions.getOne, (s,) => ({
    ...s,
    isLoadingForm: true,
    form: null
  })),
  on(ProductosActions.getOneSuccess, (s, { entity }) => ({
    ...s,
    isLoadingForm: false,
    form: entity
  })),
  on(ProductosActions.clearForm, (s,) => ({
    ...s,
    isLoadingForm: false,
    form: null
  })),
  on(ProductosActions.getTipoCategoriasProductos, (s,) => ({
      ...s,
      tipoCategoriasProductos: {
          isLoading: true,
          items: []
      }
  })),
  on(ProductosActions.getTipoCategoriasProductosSuccess, (s, { categorias }) => ({
      ...s,
      tipoCategoriasProductos: {
          isLoading: false,
          items: categorias
      }
  })),

  // Sucursales
  on(ProductosActions.loadSucursales, (s) => ({
    ...s,
    sucursales: { ...s.sucursales, isLoading: true }
  })),
  on(ProductosActions.loadSucursalesSuccess, (s, { sucursales }) => ({
    ...s,
    sucursales: { isLoading: false, items: sucursales }
  })),
  on(ProductosActions.loadSucursalesFailure, (s) => ({
    ...s,
    sucursales: { ...s.sucursales, isLoading: false }
  })),

  // Grupos modificadores
  on(ProductosActions.loadGruposModificadores, (s) => ({
    ...s,
    gruposModificadores: { ...s.gruposModificadores, isLoading: true }
  })),
  on(ProductosActions.loadGruposModificadoresSuccess, (s, { grupos }) => ({
    ...s,
    gruposModificadores: { isLoading: false, isSaving: false, items: grupos }
  })),
  on(ProductosActions.loadGruposModificadoresFailure, (s) => ({
    ...s,
    gruposModificadores: { ...s.gruposModificadores, isLoading: false }
  })),

  // Add grupo modificador
  on(ProductosActions.addGrupoModificador, (s) => ({
    ...s,
    gruposModificadores: { ...s.gruposModificadores, isSaving: true }
  })),
  on(ProductosActions.addGrupoModificadorSuccess, (s) => ({
    ...s,
    gruposModificadores: { ...s.gruposModificadores, isSaving: false }
  })),
  on(ProductosActions.addGrupoModificadorFailure, (s) => ({
    ...s,
    gruposModificadores: { ...s.gruposModificadores, isSaving: false }
  })),

  // Remove grupo modificador
  on(ProductosActions.removeGrupoModificador, (s) => ({
    ...s,
    gruposModificadores: { ...s.gruposModificadores, isSaving: true }
  })),
  on(ProductosActions.removeGrupoModificadorSuccess, (s, { productoGrupoId }) => ({
    ...s,
    gruposModificadores: {
      ...s.gruposModificadores,
      isSaving: false,
      items: s.gruposModificadores.items.filter(g => g.id !== productoGrupoId)
    }
  })),
  on(ProductosActions.removeGrupoModificadorFailure, (s) => ({
    ...s,
    gruposModificadores: { ...s.gruposModificadores, isSaving: false }
  })),
);
