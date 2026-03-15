export interface Cupon {
  id: string;
  cuponCampaniaId: string;
  codigo: string;
  limiteUsos: number | null;
  usosRealizados: number;
  usuarioId: string | null;
  activo: boolean;
  campaniaNombre?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface GenerarCuponesDto {
  campaniaId: string;
  cantidad: number;
  prefijo?: string;
  limiteUsosPorCupon?: number;
  asignarUsuarioId?: string;
}
