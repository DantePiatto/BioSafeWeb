export interface CampaniaCupon {
  id: string;
  negocioId: string;
  nombre: string;
  limiteTotalUsos: number | null;
  limiteTotalPorUsuarios: number | null;
  tipoDescuentoId: string;
  valorDescuento: number;
  topeDescuento: number | null;
  montoMinimo: number;
  canal: string;
  fechaInicio: string;
  fechaFin: string;
  activo: boolean;
  negocioNombre?: string;
  totalCuponesGenerados?: number;
  totalCuponesUsados?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CampaniaCuponCreateDto {
  negocioId: string;
  nombre: string;
  limiteTotalUsos: number | null;
  limiteTotalPorUsuarios: number | null;
  tipoDescuentoId: string;
  valorDescuento: number;
  topeDescuento: number | null;
  montoMinimo: number;
  canal: string;
  fechaInicio: string;
  fechaFin: string;
}

export interface CampaniaCuponUpdateDto extends CampaniaCuponCreateDto {
  id: string;
  activo: boolean;
}
