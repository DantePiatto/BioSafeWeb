export function validatePositive(value: number | null | undefined, fieldName: string): string | null {
  if (value !== null && value !== undefined && value <= 0) {
    return `${fieldName} debe ser mayor a 0`;
  }
  return null;
}

export function validateNonNegative(value: number | null | undefined, fieldName: string): string | null {
  if (value !== null && value !== undefined && value < 0) {
    return `${fieldName} no puede ser negativo`;
  }
  return null;
}

export function validateRange(value: number | null | undefined, min: number, max: number, fieldName: string): string | null {
  if (value === null || value === undefined) {
    return null;
  }

  if (value < min || value > max) {
    return `${fieldName} debe estar entre ${min} y ${max}`;
  }
  return null;
}

export function validateMax(value: number | null | undefined, max: number, fieldName: string): string | null {
  if (value !== null && value !== undefined && value > max) {
    return `${fieldName} no puede exceder ${max}`;
  }
  return null;
}

export function validateMin(value: number | null | undefined, min: number, fieldName: string): string | null {
  if (value !== null && value !== undefined && value < min) {
    return `${fieldName} debe ser al menos ${min}`;
  }
  return null;
}
