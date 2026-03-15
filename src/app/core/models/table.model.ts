import { Categoria } from "../../features/categorias/domain/categoria.model";
import { Parametro } from "./parametro.model";

export interface TableHeader {
  label: string;
  key?: string;           // clave de sort que usarás en tu API
  sortable?: boolean;
  align?: Align;
  class?: string;
  width?: string;         // opcional: w-32, etc.
}

export interface TableStateNegocio<T> {
  rows: T[];
  total: number;
  loading: boolean;
  error?: string | null;
  query: TableQuery;
  headers: TableHeader[];
  isSaving: boolean;
  form: T | null;
  isLoadingForm: boolean;

  tipoNegocio: {
    isLoading: boolean;
    items: Parametro[]; // aquí podrías poner un tipo específico en lugar de any[]
  };
}


export interface TableStateRepartidor<T> {
  rows: T[];
  total: number;
  loading: boolean;
  error?: string | null;
  query: TableQuery;
  headers: TableHeader[];
  isSaving: boolean;
  form: T | null;
  isLoadingForm: boolean;
  
  tipoVehiculos: {
    isLoading: boolean;
    items: Parametro[]; // aquí podrías poner un tipo específico en lugar de any[]
  };

  tipoSexo: {
    isLoading: boolean;
    items: Parametro[]; // aquí podrías poner un tipo específico en lugar de any[]
  };
}

export interface TableStateProducto<T> {
  rows: T[];
  total: number;
  loading: boolean;
  error?: string | null;
  query: TableQueryProducto;
  headers: TableHeader[];
  isSaving: boolean;
  form: T | null;
  isLoadingForm: boolean;

  tipoCategoriasProductos: {
      isLoading: boolean;
      items: Categoria[]; // aquí podrías poner un tipo específico en lugar de any[]
  };
}

export interface TableStateAdministrador<T> {
  rows: T[];
  total: number;
  loading: boolean;
  error?: string | null;
  query: TableQuery;
  headers: TableHeader[];
  isSaving: boolean;
  form: T | null;
  isLoadingForm: boolean;
  tipoSexo: {
    isLoading: boolean;
    items: Parametro[]; // aquí podrías poner un tipo específico en lugar de any[]
  };
}

export interface TableStateCliente<T> {
  rows: T[];
  total: number;
  loading: boolean;
  error?: string | null;
  query: TableQuery;
  headers: TableHeader[];


}

export interface TableStateCategoria<T> {
  rows: T[];
  total: number;
  loading: boolean;
  error?: string | null;
  query: TableQueryCategoria;
  headers: TableHeader[];
  isSaving: boolean;
  form: T | null;
  isLoadingForm: boolean;
}

export interface TableQueryProducto {
  restauranteId: string; // restaurante padre
  page: number;       // 1-based
  pageSize: number;
  sort?: string;      // nombre de columna en tu API
  dir?: SortDir;
  search?: string;    // texto de búsqueda
}

export interface TableQueryUsuarioAdministrador {
  entidadId: string; // restaurante padre
  page: number;       // 1-based
  pageSize: number;
  sort?: string;      // nombre de columna en tu API
  dir?: SortDir;
  search?: string;    // texto de búsqueda
}

export interface TableQueryCategoria {
  page: number;
  pageSize: number;
  sort?: string;
  dir?: SortDir;
  search?: string;
  includeInactive?: boolean;
}

export interface TableQuery {
  page: number;       // 1-based
  pageSize: number;
  sort?: string;      // nombre de columna en tu API
  dir?: SortDir;
  search?: string;    // texto de búsqueda
}

export type Align = 'left'|'center'|'right';


export type SortDir = 'asc' | 'desc';

export type { Response, PagedResponse } from './response.model';
