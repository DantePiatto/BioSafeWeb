import {
  CampaniaCuponCreateDto,
  CampaniaCuponUpdateDto,
} from './campania-cupon.model';
import { GenerarCuponesDto } from './cupon.model';
import {
  validateNonNegative,
  validatePositive,
  validateMax,
  validateMin,
} from '@shared/utils/number.validators';

export function validateCampaniaCupon(
  dto: CampaniaCuponCreateDto | CampaniaCuponUpdateDto
): string | null {
  if (!dto.nombre || dto.nombre.trim().length === 0) {
    return 'El nombre es requerido';
  }

  if (dto.nombre.length > 100) {
    return 'El nombre no puede exceder 100 caracteres';
  }

  if (!dto.negocioId || dto.negocioId.trim().length === 0) {
    return 'El negocio es requerido';
  }

  const montoMinimoError = validateNonNegative(dto.montoMinimo, 'El monto mínimo');
  if (montoMinimoError) return montoMinimoError;

  const TIPO_ENVIO_GRATIS = '133';
  const tipoDescuentoIdStr = String(dto.tipoDescuentoId);
  if (tipoDescuentoIdStr !== TIPO_ENVIO_GRATIS) {
    const valorDescuentoError = validatePositive(dto.valorDescuento, 'El valor del descuento');
    if (valorDescuentoError) return valorDescuentoError;
  }

  const topeDescuentoError = validateNonNegative(dto.topeDescuento, 'El tope de descuento');
  if (topeDescuentoError) return topeDescuentoError;

  const limiteTotalUsosError = validatePositive(dto.limiteTotalUsos, 'El límite total de usos');
  if (limiteTotalUsosError) return limiteTotalUsosError;

  const limitePorUsuarioError = validatePositive(dto.limiteTotalPorUsuarios, 'El límite por usuario');
  if (limitePorUsuarioError) return limitePorUsuarioError;

  if (!dto.tipoDescuentoId || String(dto.tipoDescuentoId).trim().length === 0) {
    return 'El tipo de descuento es requerido';
  }

  if (!dto.canal || dto.canal.trim().length === 0) {
    return 'El canal es requerido';
  }

  if (!dto.fechaInicio || dto.fechaInicio.trim().length === 0) {
    return 'La fecha de inicio es requerida';
  }

  if (!dto.fechaFin || dto.fechaFin.trim().length === 0) {
    return 'La fecha de fin es requerida';
  }

  if (dto.fechaInicio > dto.fechaFin) {
    return 'La fecha de inicio debe ser anterior o igual a la fecha de fin';
  }

  return null;
}

export function validateGenerarCupones(dto: GenerarCuponesDto): string | null {
  if (!dto.campaniaId || dto.campaniaId.trim().length === 0) {
    return 'El ID de campaña es requerido';
  }

  const cantidadPositivaError = validatePositive(dto.cantidad, 'La cantidad');
  if (cantidadPositivaError) return cantidadPositivaError;

  const cantidadMaxError = validateMax(dto.cantidad, 200, 'La cantidad');
  if (cantidadMaxError) return `${cantidadMaxError} cupones`;

  if (dto.prefijo && dto.prefijo.length > 10) {
    return 'El prefijo no puede exceder 10 caracteres';
  }

  if (dto.prefijo && !/^[A-Z0-9]+$/.test(dto.prefijo)) {
    return 'El prefijo solo puede contener letras mayúsculas y números';
  }

  const limiteUsosError = validateMin(dto.limiteUsosPorCupon, 1, 'El límite de usos por cupón');
  if (limiteUsosError) return limiteUsosError;

  return null;
}
