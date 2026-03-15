import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import * as RepartidorSelector from '@features/repartidores/state/repartidores.selectors';
import { RepartidoresActions } from '@features/repartidores/state/repartidores.action';
import { repartidorIdLocalStorageKey } from '../repartidor/repartidor';
import { filter, take } from 'rxjs';
import { RepartidorRequestCreate, RepartidorRequestUpdate, UsuarioRepartidor } from '../../domain/repartidor.model';
import { CommonModule } from '@angular/common';
import { TextInputManager } from '@shared/utils/textInputManager';
import { Estado } from '../../../../core/enums/estado-application';

interface RepartidorForm {
  dni: FormControl<string | null>;
  nombre: FormControl<string | null>;
  apellido: FormControl<string | null>;
  celular: FormControl<string | null>;
  sexo: FormControl<string | null>;
  correo: FormControl<string | null>;
  password: FormControl<string | null>;
  vehiculoId: FormControl<number | null>;
  placa: FormControl<string | null>;
  activo: FormControl<boolean | null>;
}

@Component({
  selector: 'app-form-repartidor',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './form-repartidor.html',
  styleUrl: './form-repartidor.scss'
})
export class FormRepartidor implements OnInit, OnDestroy {

  private fb = inject(FormBuilder);
  private router = inject(Router);

  private activatedRoute = inject(ActivatedRoute);
  private store = inject(Store);
  public inputManager = inject(TextInputManager);

  isSaving$ = this.store.select(RepartidorSelector.selectIsSaving);
  isLoadingForm$ = this.store.select(RepartidorSelector.selectIsLoadingForm);
  formEntity$ = this.store.select(RepartidorSelector.selectForm);
  tipoVehiculosList$ = this.store.select(RepartidorSelector.selectTipoVehiculos);
  tipoSexoList$ = this.store.select(RepartidorSelector.selectTipoSexo);

  // Modo
  Estado = Estado;
  applicationMode = Estado.register;
  private id: string | null = null;
  showPassword = false;

  readonly MAX_DNI = 8;
  readonly MAX_NOMBRE = 80;
  readonly MAX_APELLIDO = 120;
  readonly MAX_CORREO = 150;
  readonly MAX_CELULAR = 9;
  readonly MAX_PLACA = 7;
  readonly MIN_PASSWORD = 6;
  readonly MAX_PASSWORD = 20;

  form = this.fb.group<RepartidorForm>({
    dni: this.fb.control('', {
      nonNullable: true, validators: [
        Validators.required, Validators.minLength(this.MAX_DNI), Validators.maxLength(this.MAX_DNI),
        Validators.pattern(new RegExp(`^\\d{${this.MAX_DNI}}$`))]
    }), // exactamente 8 números
    nombre: this.fb.control('', {
      nonNullable: true, validators: [
        Validators.required, Validators.maxLength(this.MAX_NOMBRE),
        Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)]
    }), // solo letras
    apellido: this.fb.control('', {
      nonNullable: true, validators: [
        Validators.required, Validators.maxLength(this.MAX_APELLIDO),
        Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)]
    }), // solo letras
    celular: this.fb.control('', {
      nonNullable: true, validators: [
        Validators.required, Validators.minLength(this.MAX_CELULAR), Validators.maxLength(this.MAX_CELULAR),
        Validators.pattern(new RegExp(`^\\d{${this.MAX_CELULAR}}$`))]
    }),
    sexo: this.fb.control('', { nonNullable: true, validators: [Validators.required] }),
    correo: this.fb.control('', {
      nonNullable: true,
      validators: [
        Validators.required, Validators.email,
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)]
    }), // email válido
    password: this.fb.control(null, {
      validators: [
        Validators.required, 
        Validators.minLength(this.MIN_PASSWORD),
        Validators.maxLength(this.MAX_PASSWORD)
      ]
    }), // // solo letras y números
    vehiculoId: this.fb.control(null, { validators: [Validators.required] }),
    placa: this.fb.control('', {
      nonNullable: true, validators: [
        Validators.required, Validators.maxLength(this.MAX_PLACA),
        Validators.pattern(/^[A-Z0-9]{3,4}-?[A-Z0-9]{2,3}$/)]
    }), // Ejemplo: ABC-123 o ABCD12, máximo un guion
      activo: this.fb.control(true, { nonNullable: true }),   // 👈 AGREGADO
  });

  ngOnInit(): void {
    const mode = this.activatedRoute.snapshot.paramMap.get('mode') as keyof typeof Estado;

    if (mode && Estado[mode]) {
      this.applicationMode = Estado[mode];
    }

    this.store.dispatch(RepartidoresActions.getTipoVehiculos());

    this.id = localStorage.getItem(repartidorIdLocalStorageKey);

    if (this.id && (this.applicationMode === Estado.edit || this.applicationMode === Estado.view)) {

      // 🔹 Config común para edit y view
      this.store.dispatch(RepartidoresActions.getOne({ id: this.id }));

      this.formEntity$
        .pipe(filter(Boolean), take(1))
        .subscribe((r: UsuarioRepartidor) => {
          const commonData = {
            dni: r.usuario.dni,
            nombre: r.usuario.nombres,
            apellido: r.usuario.apellidos,
            celular: r.usuario.celular,
            correo: r.usuario.correo,
            vehiculoId: r.vehiculoId ? Number(r.vehiculoId) : null,
            placa: r.placa,
            activo: r.activo
          };

          if (this.applicationMode === Estado.edit) {
            this.form.get('password')?.clearValidators();
            this.form.get('password')?.updateValueAndValidity();

            this.form.get('sexo')?.clearValidators();
            this.form.get('sexo')?.updateValueAndValidity();

            this.form.patchValue(commonData);
          } else if (this.applicationMode === Estado.view) {
            this.form.patchValue({ ...commonData, sexo: r.usuario.sexoId });
            this.form.disable();
          }
        });
    } else {
      // 🔹 Modo register
      this.applicationMode = Estado.register;

      this.store.dispatch(RepartidoresActions.getTipoSexo());
      this.store.dispatch(RepartidoresActions.clearForm());
      // this.preCargardata();
    }
  }

  ngOnDestroy(): void {
    localStorage.removeItem(repartidorIdLocalStorageKey);
  }

  cancelar(): void { this.router.navigate(['/repartidores']); }

  preCargardata(): void {
    this.form.patchValue({
      dni: '12345678',
      nombre: 'Juan',
      apellido: 'Pérez',
      celular: '987654321',
      sexo: '121',
      correo: 'juan.perez@test.com',
      password: '123456',
      vehiculoId: 41,
      placa: 'ABC1234',
    });
  }

  guardar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    const v = this.form.value;

    if (this.applicationMode === Estado.edit && this.id) {
      const payload: RepartidorRequestUpdate = {
        id: this.id,
        dni: v.dni!,
        nombre: v.nombre!,
        apellido: v.apellido!,
        celular: v.celular!,
        correo: v.correo!,
        vehiculoId: v.vehiculoId!,
        placa: v.placa!,
        activo: v.activo! 
      };

      this.store.dispatch(RepartidoresActions.update({ payload: payload }));
    } else if (this.applicationMode === Estado.register) {

      const payload: RepartidorRequestCreate = {
        dni: v.dni!,
        nombre: v.nombre!,
        apellido: v.apellido!,
        celular: v.celular!,
        sexoId: v.sexo!,
        correo: v.correo!,
        password: v.password!,
        vehiculoId: v.vehiculoId!,
        placa: v.placa!
      };
      this.store.dispatch(RepartidoresActions.create({ payload: payload }));
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
}
