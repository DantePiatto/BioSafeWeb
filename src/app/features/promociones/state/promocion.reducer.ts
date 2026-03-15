import { createReducer, on } from '@ngrx/store';
import { Promocion } from '../domain/promocion.model';
import { PromocionesActions } from './promocion.action';
import { SortDir, TableHeader } from '../../../core/models';
import { Parametro } from '@core/models/parametro.model';

export interface PromocionQuery {
  negocioId?: string;
  sucursalId?: string;
  filterType?: 'negocio' | 'sucursal';
  page: number;
  pageSize: number;
  sort?: string;
  dir?: SortDir;
  search?: string;
}

export interface PromocionesState {
  rows: Promocion[];
  total: number;
  loading: boolean;
  error: string | null;
  query: PromocionQuery;
  headers: TableHeader[];
  isSaving: boolean;
  form: Promocion | null;
  isLoadingForm: boolean;
  sucursales: { isLoading: boolean; items: { id: string, nombre: string }[] };
  tipoDescuento: { isLoading: boolean; items: Parametro[] };
  tipoAplicacion: { isLoading: boolean; items: Parametro[] };
  categorias: { isLoading: boolean; items: { id: string, nombre: string }[] };
  productos: { isLoading: boolean; items: { id: string, nombre: string }[] };
  formReady: boolean
}

const initialState: PromocionesState = {
  rows: [],
  total: 0,
  loading: false,
  error: null,
  query: {
    negocioId: '',
    sucursalId: '',
    filterType: 'negocio',
    page: 1,
    pageSize: 10,
    sort: 'nombre',
    dir: 'asc',
    search: ''
  },
  headers: [
    { label: 'Nombre', key: 'nombre', sortable: true, align: 'left' },
    { label: 'Sucursal', key: 'sucursalNombre', sortable: true, align: 'left', width: 'w-48' },
    { label: 'Tipo', key: 'tipoDescuentoId', sortable: true, align: 'left', width: 'w-40' },
    { label: 'Descuento', key: 'valorDescuento', sortable: true, align: 'right', width: 'w-32' },
    { label: 'Vigencia', key: 'fechaInicio', sortable: true, align: 'left', width: 'w-48' },
    { label: 'Canal', key: 'canal', sortable: true, align: 'center', width: 'w-28' },
    { label: 'Estado', key: 'activo', sortable: true, align: 'left', width: 'w-28' },
    { label: 'Acciones', key: '', sortable: false, align: 'left', width: 'w-32' },
  ],
  isSaving: false,
  form: null,
  isLoadingForm: false,
  sucursales: { isLoading: false, items: [] },
  tipoDescuento: { isLoading: false, items: [] },
  tipoAplicacion: { isLoading: false, items: [] },
  categorias: { isLoading: false, items: [] },
  productos: { isLoading: false, items: [] },
  formReady: false
};

export const promocionesFeatureKey = 'promociones';

export const promocionesReducer = createReducer(
  initialState,
  on(PromocionesActions.init, (s, { negocioId, filterType }) => {
    const targetType = filterType ?? 'negocio';
    return {
      ...s,
      query: {
        ...s.query,
        negocioId: targetType === 'negocio' ? (negocioId ?? '') : '',
        sucursalId: targetType === 'sucursal' ? (negocioId ?? '') : '',
        filterType: targetType,
        page: 1
      }
    };
  }),
  on(PromocionesActions.changePage, (s, { page }) => ({ 
    ...s, 
    query: { ...s.query, page } 
  })),
  on(PromocionesActions.changePageSize, (s, { pageSize }) => ({
    ...s,
    query: { ...s.query, pageSize, page: 1 }
  })),
  on(PromocionesActions.changeSort, (s, { sort, dir }) => ({
    ...s,
    query: { ...s.query, sort, dir, page: 1 }
  })),
  on(PromocionesActions.changeSearch, (s, { search }) => ({
    ...s,
    query: { ...s.query, search, page: 1 }
  })),

  on(PromocionesActions.loadRequested, (s) => ({ 
    ...s, 
    loading: true, 
    error: null 
  })),
  on(PromocionesActions.loadSucceeded, (s, { data, total }) => ({ 
    ...s, 
    rows: data, 
    total: total ?? 0, 
    loading: false 
  })),
  on(PromocionesActions.loadFailed, (s, { error }) => ({ 
    ...s, 
    loading: false, 
    error 
  })),
  
  on(PromocionesActions.create, (s) => ({
    ...s,
    isSaving: true
  })),
  on(PromocionesActions.createSuccess, (s) => ({
    ...s,
    isSaving: false,
    form: null
  })),
  on(PromocionesActions.createFailure, (s) => ({
    ...s,
    isSaving: false
  })),
  
  on(PromocionesActions.update, (s) => ({
    ...s,
    isSaving: true
  })),
  on(PromocionesActions.updateSuccess, (s) => ({
    ...s,
    isSaving: false,
    form: null
  })),
  on(PromocionesActions.updateFailure, (s) => ({
    ...s,
    isSaving: false
  })),
  
  on(PromocionesActions.getOne, (s) => ({
    ...s,
    isLoadingForm: true,
    form: null
  })),
  on(PromocionesActions.getOneSuccess, (s, { entity }) => ({
    ...s,
    isLoadingForm: false,
    form: entity
  })),
  
  on(PromocionesActions.clearForm, (s) => ({
    ...s,
    isLoadingForm: false,
    form: null
  })),

  on(PromocionesActions.loadSucursalesByNegocio, (s) => ({
    ...s,
    sucursales: { isLoading: true, items: [] }
  })),
  on(PromocionesActions.loadSucursalesByNegocioSuccess, (s, { sucursales }) => ({
    ...s,
    sucursales: { isLoading: false, items: sucursales }
  })),
  on(PromocionesActions.loadTipoDescuento, (s) => ({
    ...s,
    tipoDescuento: { isLoading: true, items: [] }
  })),
  on(PromocionesActions.loadTipoDescuentoSuccess, (s, { tipos }) => ({
    ...s,
    tipoDescuento: { isLoading: false, items: tipos }
  })),
  on(PromocionesActions.loadTipoAplicacion, (s) => ({
    ...s,
    tipoAplicacion: { isLoading: true, items: [] }
  })),
  on(PromocionesActions.loadTipoAplicacionSuccess, (s, { tipos }) => ({
    ...s,
    tipoAplicacion: { isLoading: false, items: tipos }
  })),

  // ===================== CATEGORÍAS =====================
  on(PromocionesActions.loadCategorias, (s) => ({
    ...s,
    categorias: { isLoading: true, items: [] }
  })),
  on(PromocionesActions.loadCategoriasSuccess, (s, { categorias }) => ({
    ...s,
    categorias: { isLoading: false, items: categorias }
  })),

  // ===================== PRODUCTOS =====================
  on(PromocionesActions.loadProductosBySucursal, (s) => ({
    ...s,
    productos: { isLoading: true, items: [] }
  })),
  on(PromocionesActions.loadProductosBySucursalSuccess, (s, { productos }) => ({
    ...s,
    productos: { isLoading: false, items: productos }
  })),
  on(PromocionesActions.loadSucursalesByPromocion, (s) => ({
    ...s,
    sucursales: { isLoading: true, items: [] }
  })),

  on(PromocionesActions.loadSucursalesByPromocionSuccess, (s, { sucursales }) => ({
    ...s,
    sucursales: { isLoading: false, items: sucursales }
  })),
);
