import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  OnInit,
  DestroyRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { filter, map, startWith, take } from 'rxjs';
import { Store } from '@ngrx/store';
import { CuponesActions } from '../../state/cupon.action';
import * as CuponSelector from '../../state/cupon.selectors';
import { Estado } from '../../../../core/enums/estado-application';
import { OnlyNumbersDirective } from '../../../../shared/directives/only-numbers.directive';
import { CampaniaCupon, CampaniaCuponCreateDto, CampaniaCuponUpdateDto } from '../../domain/campania-cupon.model';
import { cuponIdLocalStorageKey } from '../cupon/cupon';
import { negocioIdLocalStorageKey } from '../../../negocios/presentation/negocio/negocio';

interface CampaniaForm {
  nombre: FormControl<string | null>;
  tipoDescuentoId: FormControl<string | null>;
  valorDescuento: FormControl<number | null>;
  topeDescuento: FormControl<number | null>;
  montoMinimo: FormControl<number | null>;
  fechaInicio: FormControl<string | null>;
  fechaFin: FormControl<string | null>;
  limiteTotalUsos: FormControl<number | null>;
  limiteTotalPorUsuarios: FormControl<number | null>;
  canal: FormControl<string | null>;
  activo?: FormControl<boolean>;
}

@Component({
  standalone: true,
  selector: 'app-form-cupon',
  imports: [CommonModule, ReactiveFormsModule, OnlyNumbersDirective],
  templateUrl: './form-cupon.html',
  styleUrl: './form-cupon.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FormCupon implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private store = inject(Store);
  private destroyRef = inject(DestroyRef);

  isSaving$ = this.store.select(CuponSelector.selectIsSaving);
  isLoadingForm$ = this.store.select(CuponSelector.selectIsLoadingForm);
  formEntity$ = this.store.select(CuponSelector.selectForm);
  tiposDescuento$ = this.store.select(CuponSelector.selectTiposDescuento);

  private idNegocio$ = this.store.select(CuponSelector.selectNegocioIdFromQuery);
  private idNegocio: string | null = null;

  Estado = Estado;
  applicationMode: Estado = Estado.register;
  idCampania: string | null = null;

  private negocioIdFromCampania: string | null = null;
  formHasChanges = false;

  mostrarValorDescuento = true;
  mostrarTopeDescuento = true;
  readonly TIPO_PORCENTAJE = '131';
  readonly TIPO_FIJO = '132';
  readonly TIPO_ENVIO_GRATIS = '133';

  canales = [
    { value: 'WEB', label: 'Web' },
    { value: 'APP', label: 'App Móvil' },
    { value: 'TODOS', label: 'Todos los canales' },
  ];

  form = this.fb.group<CampaniaForm>({
    nombre: this.fb.control('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    tipoDescuentoId: this.fb.control(null, {
      validators: [Validators.required],
    }),
    valorDescuento: this.fb.control(null, {
      validators: [Validators.required, Validators.min(0)],
    }),
    topeDescuento: this.fb.control(null, { validators: [Validators.min(0)] }),
    montoMinimo: this.fb.control(0, {
      validators: [Validators.required, Validators.min(0)],
    }),
    fechaInicio: this.fb.control('', { validators: [Validators.required] }),
    fechaFin: this.fb.control('', { validators: [Validators.required] }),
    limiteTotalUsos: this.fb.control(null, {
      validators: [Validators.required, Validators.min(1)],
    }),
    limiteTotalPorUsuarios: this.fb.control(null, {
      validators: [Validators.required, Validators.min(1)],
    }),
    canal: this.fb.control('TODOS', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    activo: this.fb.control(true, { nonNullable: true }),
  });

  ngOnInit(): void {
    this.idNegocio$
      .pipe(
        map(id => id ?? null),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(id => {
        this.idNegocio = id;
      });
    this.setupRouteSubscriptions();
    this.setupFormSubscriptions();
    this.loadTiposDescuento();
  }

  private setupRouteSubscriptions(): void {
    this.route.paramMap.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(params => {

      const mode = (params.get('mode') as Estado) ?? Estado.register;
      this.applicationMode = mode;

      const id = params.get('id');
      this.idCampania = id;

      if (id && (mode === Estado.edit || mode === Estado.view)) {
        this.store.dispatch(CuponesActions.getOne({ id }));
      } else if (mode === Estado.register) {
        this.store.dispatch(CuponesActions.clearForm());
      }
    });

    this.formEntity$
      .pipe(
        filter(Boolean),
        take(1)
      )
      .subscribe((c: CampaniaCupon) => {
        this.patchFormWithEntity(c);
      });
  }

  private patchFormWithEntity(c: CampaniaCupon): void {
    const fechaInicioFormatted = this.formatDateForInput(c.fechaInicio);
    const fechaFinFormatted = this.formatDateForInput(c.fechaFin);
    this.negocioIdFromCampania = c.negocioId;

    this.form.enable({ emitEvent: false });
    this.form.patchValue({
      nombre: c.nombre,
      tipoDescuentoId: c.tipoDescuentoId,
      valorDescuento: c.valorDescuento,
      topeDescuento: c.topeDescuento,
      montoMinimo: c.montoMinimo,
      fechaInicio: fechaInicioFormatted,
      fechaFin: fechaFinFormatted,
      limiteTotalUsos: c.limiteTotalUsos,
      limiteTotalPorUsuarios: c.limiteTotalPorUsuarios,
      canal: c.canal,
      activo: c.activo,
    }, { emitEvent: false });

    this.updateValidationsByTipoDescuento(c.tipoDescuentoId, true);

    if (this.applicationMode === Estado.view) {
      this.form.disable({ emitEvent: false });
    } else if (this.applicationMode === Estado.edit) {
      this.form.valueChanges
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => {
          this.formHasChanges = true;
        });
    }
  }

  private setupFormSubscriptions(): void {
    this.form.get('tipoDescuentoId')?.valueChanges
      .pipe(
        startWith(this.form.get('tipoDescuentoId')?.value),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(tipoId => {
        this.updateValidationsByTipoDescuento(tipoId ?? null);
      });
  }

  private loadTiposDescuento(): void {
    this.store.dispatch(CuponesActions.getTiposDescuento());
  }

  private updateValidationsByTipoDescuento(
    tipoId: string | number | null,
    skipSetValue: boolean = false
  ): void {
    const valorControl = this.form.get('valorDescuento');
    const topeControl = this.form.get('topeDescuento');

    const tipoIdStr = tipoId !== null ? String(tipoId) : null;

    this.mostrarValorDescuento =
      tipoIdStr !== null && tipoIdStr !== this.TIPO_ENVIO_GRATIS;
    this.mostrarTopeDescuento =
      tipoIdStr !== null && tipoIdStr !== this.TIPO_FIJO;

    if (tipoIdStr === this.TIPO_ENVIO_GRATIS) {
      if (!skipSetValue) {
        valorControl?.setValue(0);
      }
      valorControl?.clearValidators();
      valorControl?.updateValueAndValidity({ emitEvent: false });
      valorControl?.disable({ emitEvent: false });

      topeControl?.setValidators([Validators.min(0)]);
      if (!skipSetValue) {
        topeControl?.setValue(null);
      }
      topeControl?.enable();
      topeControl?.updateValueAndValidity({ emitEvent: false });
    } else if (tipoIdStr === this.TIPO_PORCENTAJE) {
      valorControl?.setValidators([
        Validators.required,
        Validators.min(0.01),
        Validators.max(100),
      ]);
      if (!skipSetValue) {
        valorControl?.setValue(null);
      }
      valorControl?.enable();
      valorControl?.updateValueAndValidity({ emitEvent: false });

      topeControl?.setValidators([Validators.min(0)]);
      if (!skipSetValue) {
        topeControl?.setValue(null);
      }
      topeControl?.enable();
      topeControl?.updateValueAndValidity({ emitEvent: false });
    } else if (tipoIdStr === this.TIPO_FIJO) {
      valorControl?.setValidators([Validators.required, Validators.min(0.01)]);
      if (!skipSetValue) {
        valorControl?.setValue(null);
      }
      valorControl?.enable();
      valorControl?.updateValueAndValidity({ emitEvent: false });

      topeControl?.clearValidators();
      if (!skipSetValue) {
        topeControl?.setValue(null);
      }
      topeControl?.updateValueAndValidity({ emitEvent: false });
      topeControl?.disable();
    } else {
      valorControl?.setValidators([Validators.required, Validators.min(0)]);
      valorControl?.enable();
      valorControl?.updateValueAndValidity({ emitEvent: false });

      topeControl?.setValidators([Validators.min(0)]);
      topeControl?.enable();
      topeControl?.updateValueAndValidity({ emitEvent: false });
    }
  }

  private formatDateForInput(date: string): string {
    if (!date) return '';

    if (date.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return date;
    }

    if (date.includes('/')) {
      const [day, month, year] = date.split('/');
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }

    if (date.includes('T')) {
      return date.split('T')[0];
    }

    return date;
  }

  cancelar(): void {
    this.router.navigate(['/cupones']);
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const baseDto = this.buildBaseDto();

    if (this.applicationMode === Estado.edit && this.idCampania) {
      // --- MODO UPDATE ---
      if (!this.negocioIdFromCampania) {
         console.error('No se encontró el negocioId de la campaña a editar.');
         return;
      }
      
      const dto: CampaniaCuponUpdateDto = {
        ...baseDto,
        id: this.idCampania,
        negocioId: this.negocioIdFromCampania,
        activo: this.form.getRawValue().activo ?? true,
      };
      this.store.dispatch(CuponesActions.update({ dto }));

    } else {
      // --- MODO CREATE ---
      if (!this.idNegocio) {
        console.error('ID de negocio no disponible. No se puede crear.');
        return;
      }
      
      const dto: CampaniaCuponCreateDto = {
        ...baseDto,
        negocioId: this.idNegocio,
      };
      this.store.dispatch(CuponesActions.create({ dto }));
    }
  }

  ngOnDestroy(): void {
    localStorage.removeItem(cuponIdLocalStorageKey);
    localStorage.removeItem(negocioIdLocalStorageKey);
  }

  private buildBaseDto() {
    const v = this.form.getRawValue();
    const tipoIdStr = String(v.tipoDescuentoId);
    const esFijo = tipoIdStr === this.TIPO_FIJO;
    const esEnvioGratis = tipoIdStr === this.TIPO_ENVIO_GRATIS;

    const valorDescuentoFinal = esEnvioGratis ? 0 : (v.valorDescuento ?? 0);
    const topeDescuentoFinal = esFijo ? 0 : (v.topeDescuento ?? 0);

    return {
      nombre: v.nombre || '',
      tipoDescuentoId: v.tipoDescuentoId!,
      valorDescuento: valorDescuentoFinal,
      topeDescuento: topeDescuentoFinal,
      montoMinimo: v.montoMinimo || 0,
      fechaInicio: v.fechaInicio!,
      fechaFin: v.fechaFin!,
      limiteTotalUsos: v.limiteTotalUsos!,
      limiteTotalPorUsuarios: v.limiteTotalPorUsuarios!,
      canal: v.canal || 'TODOS',
    };
  }
}
