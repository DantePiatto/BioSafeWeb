import { SortDir } from '../../../core/models';

export interface Administrador {
  id: string;
  nombres: string;
  apellidos: string;
  correo: string;
  celular?: string | null;
  telefono?: string | null;
  dni?: string | null;
  rol?: string | null;
  rolId?: number | null;
  sexo?: string | null;
  sexoId?: number | null;
  activo?: boolean;
  creadoEl?: string;
}

export interface AdministradorPaginationRequest {
  page: number;
  pageSize: number;
  sort?: string;
  dir?: SortDir;
  search?: string;
}
