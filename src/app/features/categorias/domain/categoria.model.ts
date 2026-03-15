import { SortDir } from '../../../core/models';

export interface Categoria {
  id: string;
  nombre: string;
  descripcion: string;
  logoUrl?: string | null;
  imagenUrl?: string | null;
  orden: number;
  activo: boolean;
}

export interface CategoriaPaginationRequest {
  page: number;
  pageSize: number;
  sort?: string;
  dir?: SortDir;
  search?: string;
  includeInactive?: boolean;
}
