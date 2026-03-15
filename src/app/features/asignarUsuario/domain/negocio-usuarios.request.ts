export interface UsuarioNegocioPaginationRequest {
  negocioId: string;
  page: number;
  pageSize: number;
  sort?: string;
  dir?: 'asc' | 'desc';
  search?: string;
}

export interface AsignarUsuarioNegocioRequest {
  negocioId: string;
  usuariosAdministradores: string[];
}
