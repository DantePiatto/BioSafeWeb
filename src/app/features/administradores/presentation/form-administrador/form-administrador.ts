import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { AdministradoresActions } from '@features/administradores/state/administrador.action';
import * as AdminSelector from '@features/administradores/state/administrador.selectors';
import { TextInputManager } from '@shared/utils/textInputManager';
import { Estado } from '@core/enums/estado-application';
import { RolEnum } from '@core/enums/rol-enum';
import { Parametro } from '@core/models/parametro.model';
import { Administrador } from '../../domain/administrador.model';
import { selectRoleId } from '@core/state';

@Component({
  selector: 'app-form-administrador',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './form-administrador.html',
})
export class FormAdministrador {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private store = inject(Store);
  private destroyRef = inject(DestroyRef);
  public inputManager = inject(TextInputManager);
  private roleIdSignal = this.store.selectSignal(selectRoleId);

  isSaving$ = this.store.select(AdminSelector.selectIsSaving);
  tipoSexoList$ = this.store.select(AdminSelector.selectTipoSexo);
  isLoadingForm$ = this.store.select(AdminSelector.selectIsLoadingForm);
  formEntity$ = this.store.select(AdminSelector.selectForm);

  Estado = Estado;

  readonly MAX_DNI = 8;
  readonly MAX_NOMBRE = 80;
  readonly MAX_APELLIDO = 120;
  readonly MAX_CORREO = 150;
  readonly MAX_CELULAR = 9;
  readonly MAX_PLACA = 7;
  readonly MIN_PASSWORD = 6;
  readonly MAX_PASSWORD = 20;

  showPassword = false;
  applicationMode: Estado = Estado.register;
  public administradorId: string | null = null;
  private pendingSexoName: string | null = null;
  private sexoOptions: Parametro[] = [];

  readonly roleOptions = [
    {
      id: RolEnum.Administrador,
      value: 'Administrador',
      label: 'Administrador general',
      description: 'Control total de la plataforma: usuarios, negocios, reportes y configuración.',
      icon: 'fa-solid fa-crown',
      accent: 'text-amber-600'
    },
    {
      id: RolEnum.AdministradorNegocio,
      value: 'AdministradorNegocio',
      label: 'Administrador de negocio',
      description: 'Gestiona los negocios asociados: catálogos, promociones y operaciones.',
      icon: 'fa-solid fa-store',
      accent: 'text-emerald-600'
    },
    {
      id: RolEnum.AdministradorSucursal,
      value: 'AdministradorSucursal',
      label: 'Administrador de sucursal',
      description: 'Opera una sucursal específica (pedidos, productos, usuarios locales).',
      icon: 'fa-solid fa-building',
      accent: 'text-indigo-600'
    },
  ];

  form = this.fb.group({
    nombres: ['', [Validators.required, Validators.maxLength(this.MAX_NOMBRE)]],
    apellidos: ['', [Validators.required, Validators.maxLength(this.MAX_APELLIDO)]],
    correo: ['', [Validators.required, Validators.email, Validators.maxLength(this.MAX_CORREO)]],
    password: ['', [Validators.required, Validators.minLength(this.MIN_PASSWORD), Validators.maxLength(this.MAX_PASSWORD)]],
    celular: ['', [Validators.maxLength(this.MAX_CELULAR)]],
    dni: ['', [Validators.required, Validators.pattern(new RegExp(`^\\d{${this.MAX_DNI}}$`))]],
    sexoId: [null as number | null, [Validators.required]],
    rolId: [null as number | null, [Validators.required]],
  });

  ngOnInit() {
    this.store.dispatch(AdministradoresActions.clearForm());
    this.store.dispatch(AdministradoresActions.getTipoSexo());
    this.listenForSexoOptions();
    this.listenForFormEntity();
    this.resolveMode();
  }

  ngOnDestroy(): void {
    this.store.dispatch(AdministradoresActions.clearForm());
  }

  cancelar() {
    this.router.navigate(['/usuarios-admin']);
  }

  irAEditar() {
    if (this.administradorId) {
      this.router.navigate(['/usuarios-admin', this.administradorId, 'editar']);
    }
  }

  guardar() {
    if (this.form.invalid || this.applicationMode === Estado.view) {
      this.form.markAllAsTouched();
      return;
    }
    
    const payload = this.form.value;
    
    const sexoId = Number(payload.sexoId);
    const rolId = Number(this.form.get('rolId')?.value);
    const dni = payload.dni?.trim() ?? '';
    const celular = payload.celular?.trim() || null;
    
    if (!sexoId || !rolId) {
      this.form.markAllAsTouched();
      return;
    }
    
    if (this.applicationMode === Estado.register) {
      this.store.dispatch(AdministradoresActions.register({
        payload: {
          nombres: payload.nombres!.trim(),
          apellidos: payload.apellidos!.trim(),
          correo: payload.correo!.trim(),
          password: payload.password!,
          dni,
          celular,
          sexoId,
          rolId,
        }
      }));
      return;
    }

    if (!this.administradorId) return;

    this.store.dispatch(AdministradoresActions.update({
      payload: {
        administradorId: this.administradorId,
        nombres: payload.nombres!.trim(),
        apellidos: payload.apellidos!.trim(),
        correo: payload.correo!.trim(),
        dni,
        celular,
        sexoId,
        rolId,
      }
    }));
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  selectRole(rolId: number) {
    if (this.applicationMode !== Estado.register) return;
    const allowedIds = this.availableRoleOptions.map(o => o.id);
    if (!allowedIds.includes(rolId)) return;
    this.form.patchValue({ rolId });
  }

  get isViewMode() {
    return this.applicationMode === Estado.view;
  }

  get availableRoleOptions() {
    const currentRole = this.roleIdSignal();
    if (currentRole == RolEnum.AdministradorNegocio) {
      return this.roleOptions.filter(r => r.id === RolEnum.AdministradorSucursal);
    }
    return this.roleOptions;
  }

  get headerTitle(): string {
    if (this.applicationMode === Estado.edit) return 'Editar administrador';
    if (this.applicationMode === Estado.view) return 'Detalle del administrador';
    return 'Registrar administrador';
  }

  private resolveMode() {
    const mode = this.route.snapshot.data?.['mode'] as Estado | undefined;
    this.applicationMode = mode ?? Estado.register;
    this.administradorId = this.route.snapshot.paramMap.get('administradorId');

    if (this.applicationMode === Estado.register) {
      this.form.enable({ emitEvent: false });
      this.form.reset({
        nombres: '',
        apellidos: '',
        correo: '',
        password: '',
        celular: '',
        dni: '',
        sexoId: null,
        rolId: null,
      });
      this.form.get('password')?.setValidators([
        Validators.required,
        Validators.minLength(this.MIN_PASSWORD),
        Validators.maxLength(this.MAX_PASSWORD),
      ]);
      this.form.get('password')?.updateValueAndValidity();
      return;
    }

    if (!this.administradorId) {
      this.router.navigate(['/usuarios-admin']);
      return;
    }

    this.form.get('password')?.clearValidators();
    this.form.get('password')?.updateValueAndValidity();
    this.form.get('password')?.setValue('');

    if (this.applicationMode === Estado.view) {
      this.form.disable({ emitEvent: false });
    } else {
      this.form.enable({ emitEvent: false });
      this.form.get('rolId')?.disable({ emitEvent: false });
    }

    this.store.dispatch(AdministradoresActions.getOne({ id: this.administradorId }));
  }

  private listenForFormEntity() {
    this.formEntity$
      .pipe(
        filter((entity): entity is Administrador => !!entity),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(entity => {
        const roleId = this.findRoleIdFromName(entity.rol);
        if (entity.sexo) {
          this.pendingSexoName = entity.sexo;
          this.trySyncSexoFromName();
        }
        this.form.patchValue({
          nombres: entity.nombres ?? '',
          apellidos: entity.apellidos ?? '',
          correo: entity.correo ?? '',
          celular: entity.celular ?? entity.telefono ?? '',
          dni: entity.dni ?? '',
          rolId: roleId,
        });
      });
  }

  private listenForSexoOptions() {
    this.tipoSexoList$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(state => {
        this.sexoOptions = state.items ?? [];
        this.trySyncSexoFromName();
      });
  }

  private trySyncSexoFromName() {
    if (!this.pendingSexoName || !this.sexoOptions.length) return;
    const normalized = this.normalize(this.pendingSexoName);
    const match = this.sexoOptions.find(opt => this.normalize(opt.nombre) === normalized);
    if (match) {
      this.form.patchValue({ sexoId: Number(match.id) }, { emitEvent: false });
      this.pendingSexoName = null;
    }
  }

  private findRoleIdFromName(name?: string | null): number | null {
    if (!name) return null;
    const normalized = this.normalize(name);
    const match = this.roleOptions.find(opt => this.normalize(opt.value) === normalized);
    return match?.id ?? null;
  }

  private normalize(value?: string | null) {
    return (value ?? '').replace(/\s+/g, '').toLowerCase();
  }
}
