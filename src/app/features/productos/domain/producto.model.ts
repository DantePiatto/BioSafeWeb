import { SortDir } from "../../../core/models";
import { Categoria } from "../../categorias/domain/categoria.model";

export interface ProductoPaginationRequest {
  restauranteId: string;
  page: number;       // 1-based
  pageSize: number;
  sort?: string;      // nombre de columna en tu API
  dir?: SortDir;
  search?: string;
}

export interface Producto {
    id:            string;
    restauranteId: string;
    categoriaId:   string;
    restaurante:   null;
    categoria:     Categoria;
    nombre:        string;
    descripcion:   string;
    precio:        number;
    imagenUrl:     string;
    activo:        boolean;
    sucursalIds: string[];
}

export interface ProductoBySucursal {
  id: string;
  categoriaId: string;
  categoriaNombre: string;
  nombre: string;
  descripcion: string;
  precio: number;
  imagenUrl: string;
}
