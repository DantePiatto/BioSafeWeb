export interface Promocion {
  id: string;
  sucursalId: string; // sucursalNombre
  nombre: string;
  descripcion: string;
  tipoDescuentoId: string; // tipoDescuentoNombre
  valorDescuento: number;
  topeDescuento: number | null;
  montoMinimo: number;
  prioridad: number;
  acumulable: boolean;
  canal: string;
  fechaInicio: Date;
  fechaFin: Date;
  activo: boolean;
  mostrarImagenCompleta: boolean;
  imagenUrl?: string | null;
  imagen?: string | null;
  nombreImagen?: string | null;
  sucursalNombre?: string; // deberia borrarse
  tipoPromocion?: number | null;
  tipoAplicacionId?: string | null;
  tipoDescuentoNombre?: string;
  negocioId?: string;
  negocioNombre?: string;
  categoriaIds?: string[];
  productoIds?: string[];
  horarios?: PromocionHorario[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PromocionHorario {
  id: string;
  promocionId: string;
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
  activo: boolean;
}

export interface PromocionCreateDto {
  sucursalId: string;
  nombre: string;
  descripcion: string;
  tipoDescuentoId: string;
  valorDescuento: number;
  topeDescuento: number | null;
  montoMinimo: number;
  prioridad: number;
  acumulable: boolean;
  canal: string;
  fechaInicio: string;
  fechaFin: string;
  mostrarImagenCompleta: boolean;
  imagen?: File | null;
  tipoPromocion?: number | null;
  categoriaIds?: string[];
  productoIds?: string[];
}

export interface PromocionUpdateDto {
  sucursalId: string;
  id: string;
  nombre: string;
  descripcion: string;
  tipoDescuentoId: string;
  valorDescuento: number;
  topeDescuento: number | null;
  montoMinimo: number;
  prioridad: number;
  acumulable: boolean;
  canal: string;
  fechaInicio: string;
  fechaFin: string;
  activo: boolean;
  mostrarImagenCompleta: boolean;
  imagen?: File | null;
  isUpdateImagen: boolean;
  tipoPromocion?: number | null;
  categoriaIds?: string[];
  productoIds?: string[];
}

export interface PromocionSucursal {
  id: string;
  nombre: string;
  negocioId: string;
  negocioNombre: string;
}
