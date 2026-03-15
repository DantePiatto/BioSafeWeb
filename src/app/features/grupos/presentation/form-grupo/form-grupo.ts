import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { filter, take } from 'rxjs';
import { Estado } from '../../../../core/enums/estado-application';
import { GruposActions } from '../../state/grupo.action';
import * as GrupoSelector from '../../state/grupo.selectors';
import { negocioIdLocalStorageKey } from '../../../negocios/presentation/negocio/negocio';

interface ModificadorForm {
  id?: FormControl<string | null>;
  nombre: FormControl<string | null>;
  precioExtra: FormControl<number | null>;
  cantidadMaxima: FormControl<number | null>;
  activo: FormControl<boolean>;
}

interface GrupoForm {
  nombre: FormControl<string | null>;
  tipoSeleccionId: FormControl<number | null>;
  minSel: FormControl<number | null>;
  maxSel: FormControl<number | null>;
  requerido: FormControl<boolean>;
  activo: FormControl<boolean>;
  modificadores: FormArray<FormGroup<ModificadorForm>>;
}

@Component({
  selector: 'app-form-grupo',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './form-grupo.html',
  styleUrl: './form-grupo.scss',
})
export class FormGrupo implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private store = inject(Store);

  Estado = Estado;
  applicationMode: Estado = Estado.register;
  private grupoId: string | null = null;
  private negocioId: string | null = null;

  isSaving$ = this.store.select(GrupoSelector.selectIsSaving);
  isLoadingForm$ = this.store.select(GrupoSelector.selectIsLoadingForm);
  formEntity$ = this.store.select(GrupoSelector.selectForm);
  tiposSeleccion$ = this.store.select(GrupoSelector.selectTiposSeleccion);

  form = this.fb.group<GrupoForm>({
    nombre: this.fb.control('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    tipoSeleccionId: this.fb.control(null, {
      validators: [Validators.required],
    }),
    minSel: this.fb.control(0, {
      validators: [Validators.required, Validators.min(0)],
    }),
    maxSel: this.fb.control(0, {
      validators: [Validators.required, Validators.min(0)],
    }),
    requerido: this.fb.control(false, { nonNullable: true }),
    activo: this.fb.control(true, { nonNullable: true }),
    modificadores: this.fb.array<FormGroup<ModificadorForm>>([]),
  });

  get modificadores(): FormArray<FormGroup<ModificadorForm>> {
    return this.form.get('modificadores') as FormArray<
      FormGroup<ModificadorForm>
    >;
  }

  crearModificador(modificador?: any): FormGroup<ModificadorForm> {
    return this.fb.group<ModificadorForm>({
      ...(modificador?.id && { id: this.fb.control(modificador.id) }),
      nombre: this.fb.control(modificador?.nombre ?? '', {
        validators: [Validators.required, Validators.maxLength(100)],
      }),
      precioExtra: this.fb.control(modificador?.precioExtra ?? 0, {
        validators: [Validators.required, Validators.min(0)],
      }),
      cantidadMaxima: this.fb.control(modificador?.cantidadMaxima ?? 1, {
        validators: [Validators.required, Validators.min(1)],
      }),
      activo: this.fb.control(modificador?.activo ?? true, {
        nonNullable: true,
      }),
    });
  }

  agregarModificador(): void {
    this.modificadores.push(this.crearModificador());
  }

  eliminarModificador(index: number): void {
    this.modificadores.removeAt(index);
  }

  ngOnInit(): void {
    const mode = this.route.snapshot.paramMap.get('mode') as Estado;
    this.applicationMode = mode ?? Estado.register;

    this.grupoId = localStorage.getItem(grupoIdLocalStorageKey);
    this.negocioId = localStorage.getItem(negocioIdLocalStorageKey);

    if (!this.negocioId) {
      this.router.navigate(['/negocios']);
      return;
    }

    // Cargar tipos de selección
    this.store.dispatch(GruposActions.getTipoSeleccion());

    if (this.applicationMode === Estado.register) {
      this.store.dispatch(GruposActions.clearForm());
      return;
    }

    if (this.grupoId) {
      this.store.dispatch(GruposActions.getOne({ id: this.grupoId }));

      this.formEntity$.pipe(filter(Boolean), take(1)).subscribe((grupo) => {
        this.form.patchValue({
          nombre: grupo.nombre,
          tipoSeleccionId: grupo.tipoSeleccionId,
          minSel: grupo.minSel,
          maxSel: grupo.maxSel,
          requerido: grupo.requerido,
          activo: grupo.activo,
        });

        // Cargar modificadores existentes
        this.modificadores.clear();
        if (grupo.modificadores && grupo.modificadores.length > 0) {
          grupo.modificadores.forEach((mod: any) => {
            this.modificadores.push(this.crearModificador(mod));
          });
        }

        if (this.applicationMode === Estado.view) {
          this.form.disable();
        }
      });
    }
  }

  ngOnDestroy(): void {
    localStorage.removeItem(grupoIdLocalStorageKey);
  }

  cancelar(): void {
    this.router.navigate(['negocios/grupos']);
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (!this.form.value || !this.negocioId) {
      return;
    }

    const formValues = this.form.value;

    const modificadoresPayload =
      formValues.modificadores?.map((mod) => ({
        ...(mod.id && { id: mod.id }),
        nombre: mod.nombre ?? '',
        precioExtra: mod.precioExtra ?? 0,
        cantidadMaxima: mod.cantidadMaxima ?? 1,
        activo: mod.activo ?? true,
      })) ?? [];

    if (this.applicationMode === Estado.edit && this.grupoId) {
      const payload = {
        nombre: formValues.nombre ?? '',
        tipoSeleccionId: formValues.tipoSeleccionId ?? 0,
        minSel: formValues.minSel ?? 0,
        maxSel: formValues.maxSel ?? 0,
        requerido: formValues.requerido ?? false,
        activo: formValues.activo ?? true,
        negocioId: this.negocioId,
        modificadores: modificadoresPayload,
      };
      this.store.dispatch(GruposActions.update({ id: this.grupoId, payload }));
    } else {
      const payload = {
        nombre: formValues.nombre ?? '',
        tipoSeleccionId: formValues.tipoSeleccionId ?? 0,
        minSel: formValues.minSel ?? 0,
        maxSel: formValues.maxSel ?? 0,
        requerido: formValues.requerido ?? false,
        negocioId: this.negocioId,
        modificadores: modificadoresPayload,
      };
      this.store.dispatch(GruposActions.create({ payload }));
    }
  }
}

export const grupoIdLocalStorageKey = 'idGrupo';
