import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function dateRangeValidator(startKey: string = 'fechaInicio', endKey: string = 'fechaFin'): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const inicio = control.get(startKey)?.value;
    const fin = control.get(endKey)?.value;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let hasError = false;
    const startControl = control.get(startKey);
    const endControl = control.get(endKey);

    if (inicio && new Date(inicio) > today) {
      const currentErrors = startControl?.errors || {};
      startControl?.setErrors({ ...currentErrors, fechaFutura: true });
      hasError = true;
    } else {
      if (startControl?.hasError('fechaFutura')) {
        const { fechaFutura, ...rest } = startControl.errors || {};
        startControl?.setErrors(Object.keys(rest).length ? rest : null);
      }
    }

    const errorsFin: any = {};
    if (fin && new Date(fin) > today) {
      errorsFin.fechaFutura = true;
      hasError = true;
    } else if (inicio && fin && new Date(inicio) > new Date(fin)) {
      errorsFin.fechaInvalida = true;
      hasError = true;
    }

    if (Object.keys(errorsFin).length) {
      const currentErrors = endControl?.errors || {};
      endControl?.setErrors({ ...currentErrors, ...errorsFin });
    } else {
      if (endControl?.hasError('fechaFutura') || endControl?.hasError('fechaInvalida')) {
        const { fechaFutura, fechaInvalida, ...rest } = endControl?.errors || {};
        endControl?.setErrors(Object.keys(rest).length ? rest : null);
      }
    }

    return hasError ? { dateRangeInvalid: true } : null;
  };
}
