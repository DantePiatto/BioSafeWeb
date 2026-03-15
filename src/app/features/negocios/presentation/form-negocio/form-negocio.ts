import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, filter, take } from 'rxjs';
import { NegociosActions } from '../../state/negocios.action';
import * as RestaurantSelector from '../../state/negocios.selectors';
import { DiasEspeciales, DiasRecurrentes, EspecialesRango, HorarioRango, NegocioResponse, RecurrenteRango } from '../../domain/negocio.model';
import { Estado } from '../../../../core/enums/estado-application';
import { convertirFechaBackend, convertirHoraAMinutos, normalizarHoraParaInput } from '@shared/utils/timeHelper';
import { negocioIdLocalStorageKey } from '../negocio/negocio';
import { RolEnum } from '../../../../core/enums/rol-enum';
import { selectRoleId } from '../../../../core/state';

interface NegocioForm {
  nombre: FormControl<string | null>;
  descripcion: FormControl<string | null>;
  tiempoEntrega: FormControl<number | null>;
  activo: FormControl<boolean>;

  tipoNegocioId: FormControl<number | null>;

  // Solo en registro: datos de la primera sucursal
  sucursalNombre: FormControl<string | null>;
  direccion: FormControl<string | null>;
  latitud: FormControl<number | null>;
  longitud: FormControl<number | null>;
  telefono: FormControl<string | null>;

  horarios: FormArray;       // 7 días
  diasEspeciales: FormArray;
  diasRecurrentes: FormArray;
}

@Component({
  selector: 'app-form-negocio',
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './form-negocio.html',
  styleUrl: './form-negocio.scss'
})
export class FormNegocio implements OnInit, OnDestroy {

  private fb = inject(FormBuilder);
  private router = inject(Router);

  private activatedRoute = inject(ActivatedRoute);
  private store = inject(Store);

  private readonly roleIdSignal = this.store.selectSignal(selectRoleId);
  readonly isBusinessAdmin = computed(() => Number(this.roleIdSignal()) === RolEnum.AdministradorNegocio);

  isSaving$ = this.store.select(RestaurantSelector.selectIsSaving);
  isLoadingForm$ = this.store.select(RestaurantSelector.selectIsLoadingForm);
  formEntity$ = this.store.select(RestaurantSelector.selectForm);
  tipoNegocioList$ = this.store.select(RestaurantSelector.selectTipoNegocio);

  // Modo
  Estado = Estado;
  applicationMode: Estado = Estado.register;
  private id: string | null = null;

  logoPreview: string | null = null;
  private logoFile: File | null = null;
  readonly MAX_IMAGE_MB = 2;
  isNewLogo = false;

  private destroy$ = new Subject<void>();

  form = this.fb.group<NegocioForm>({
    nombre: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(80)] }),
    descripcion: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(200)] }),
    tiempoEntrega: this.fb.control(null, { validators: [Validators.required, Validators.min(0)] }),
    activo: this.fb.control(false, { nonNullable: true }),

    tipoNegocioId: this.fb.control(null, { validators: [Validators.required] }),

    // Campos de sucursal (validados en modo registro)
    sucursalNombre: this.fb.control<string | null>(null),
    direccion: this.fb.control<string | null>(null),
    latitud: this.fb.control<number | null>(null),
    longitud: this.fb.control<number | null>(null),
    telefono: this.fb.control<string | null>(null),

    horarios: this.fb.array(
      Array.from({ length: 7 }, (_, i) => this.fb.group({
        // Backend espera Lunes=1, ..., Domingo=7
        diaSemana: this.fb.control(i + 1, { nonNullable: true }),
        cerrado: this.fb.control(false, { nonNullable: true }),
        horarioRangos: this.fb.array([])
      }))
    ),
    diasEspeciales: this.fb.array([]),
    diasRecurrentes: this.fb.array([])
  });

  ngOnInit(): void {
    const mode = this.activatedRoute.snapshot.paramMap.get('mode') as Estado;
    this.applicationMode = mode ?? Estado.register;

    this.id = localStorage.getItem(negocioIdLocalStorageKey);

    if (this.applicationMode === Estado.view || this.applicationMode === Estado.register) {
      this.store.dispatch(NegociosActions.getTipoNegocio());
    }

    if (this.id && (this.applicationMode === Estado.edit || this.applicationMode === Estado.view)) {
      // En editar/ver: no requerimos algunos campos
      this.form.get('sucursalNombre')?.clearValidators();
      this.form.get('direccion')?.clearValidators();
      this.form.get('latitud')?.clearValidators();
      this.form.get('longitud')?.clearValidators();
      this.form.get('telefono')?.clearValidators();
      this.form.get('sucursalNombre')?.updateValueAndValidity({ emitEvent: false });
      this.form.get('direccion')?.updateValueAndValidity({ emitEvent: false });
      this.form.get('latitud')?.updateValueAndValidity({ emitEvent: false });
      this.form.get('longitud')?.updateValueAndValidity({ emitEvent: false });
      this.form.get('telefono')?.updateValueAndValidity({ emitEvent: false });

      this.store.dispatch(NegociosActions.getOne({ id: this.id }));

      this.formEntity$
        .pipe(filter(Boolean), take(1))
        .subscribe((r: NegocioResponse) => {
          this.form.patchValue({
            nombre: r.nombre,
            descripcion: r.descripcion,
            tiempoEntrega: r.tiempoEntrega,
            activo: r.activo,
            tipoNegocioId: r.tipoNegocioId
          });

          // --- Horarios ---
          this.horarios.clear();
          for (let i = 0; i < 7; i++) {
            // mapea a diaSemana (1..7)
            const horarioBackend = r.horarios?.find(h => h.diaSemana === (i + 1));

            const horarioFG = this.fb.group({
              diaSemana: this.fb.control(i + 1, { nonNullable: true }),
              cerrado: this.fb.control(!horarioBackend || (horarioBackend.horarioRangos?.length ?? 0) === 0, { nonNullable: true }),
              horarioRangos: this.fb.array([])
            });

            const rangosFA = horarioFG.get('horarioRangos') as FormArray;

            if (horarioBackend?.horarioRangos) {
              horarioBackend.horarioRangos.forEach((rango: HorarioRango) => {
                rangosFA.push(this.nuevoRango(rango.horaInicio, rango.horaFin));
              });
            }

            this.horarios.push(horarioFG);
          }

          // --- Días Especiales ---
          this.diasEspeciales.clear();
          r.diasEspeciales?.forEach((d: DiasEspeciales) => {
            const especialesFG = this.fb.group({
              fecha: this.fb.control(convertirFechaBackend(d.fecha), Validators.required),

              cerradoTodoElDia: this.fb.control(d.cerradoTodoElDia, { nonNullable: true }),
              motivo: this.fb.control(d.motivo),
              especialesRangos: this.fb.array([])
            });

            const rangosFA = especialesFG.get('especialesRangos') as FormArray;
            (d.especialesRangos ?? []).forEach((rango: EspecialesRango) => {
              rangosFA.push(this.nuevoRango(rango.horaInicio, rango.horaFin));
            });

            this.diasEspeciales.push(especialesFG);
          });

          // --- Días Recurrentes ---
          this.diasRecurrentes.clear();
          r.diasRecurrentes?.forEach((d: DiasRecurrentes) => {
            const recurrenteFG = this.fb.group({
              mes: this.fb.control(d.mes, Validators.required),
              dia: this.fb.control(d.dia, Validators.required),
              cerradoTodoElDia: this.fb.control(d.cerradoTodoElDia, { nonNullable: true }),
              motivo: this.fb.control(d.motivo),
              recurrenteRangos: this.fb.array([])
            });

            const rangosFA = recurrenteFG.get('recurrenteRangos') as FormArray;
            (d.recurrenteRangos ?? []).forEach((rango: RecurrenteRango) => {
              rangosFA.push(this.nuevoRango(rango.horaInicio, rango.horaFin));
            });

            this.diasRecurrentes.push(recurrenteFG);
          });

          this.logoPreview = r.logoUrl?.length > 0 ? r.logoUrl : null;
          if (this.applicationMode === Estado.view) {
            deepDisable(this.form);
            return;
          }

          this.attachListeners();

        });
    } else {
      // Modo registrar
      this.applicationMode = Estado.register;
      this.store.dispatch(NegociosActions.clearForm());

      // En registro: validar campos de sucursal requeridos
      this.form.get('sucursalNombre')?.setValidators([Validators.required, Validators.maxLength(80)]);
      this.form.get('direccion')?.setValidators([Validators.required, Validators.maxLength(200)]);
      this.form.get('latitud')?.setValidators([]);
      this.form.get('longitud')?.setValidators([]);
      this.form.get('telefono')?.setValidators([]);
      this.form.get('sucursalNombre')?.updateValueAndValidity({ emitEvent: false });
      this.form.get('direccion')?.updateValueAndValidity({ emitEvent: false });
      this.form.get('latitud')?.updateValueAndValidity({ emitEvent: false });
      this.form.get('longitud')?.updateValueAndValidity({ emitEvent: false });
      this.form.get('telefono')?.updateValueAndValidity({ emitEvent: false });

      // this.precargarDataRegister();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  cancelar() { this.router.navigate(['/negocios']); }

  guardar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.value;
    const fd = new FormData();

    // Campos comunes
    fd.append('Nombre', v.nombre!);
    fd.append('Descripcion', v.descripcion ?? '');
    if (v.tiempoEntrega != null) fd.append('TiempoEntrega', String(v.tiempoEntrega));
    if (v.tipoNegocioId != null) fd.append('TipoNegocioId', String(v.tipoNegocioId));

    // Imagen
    if (this.logoFile) {
      fd.append('ImagenNombre', this.logoFile.name);
      fd.append('ImagenStream', this.logoFile, this.logoFile.name);
      fd.append('foto', this.logoFile, this.logoFile.name);
    }

    if (this.applicationMode === Estado.edit && this.id) {
      // Update: sin horarios ni sucursal
      fd.append('id', this.id);
      fd.append('activo', `${v.activo}`);
      fd.append('isUpdateImagen', `${this.isNewLogo}`);

      this.store.dispatch(NegociosActions.update({ formData: fd }));
    } else {
      // Create: incluye sucursal y horarios
      fd.append('SucursalNombre', v.sucursalNombre ?? '');
      fd.append('Direccion', v.direccion ?? '');
      if (v.latitud != null) fd.append('Latitud', String(v.latitud));
      if (v.longitud != null) fd.append('Longitud', String(v.longitud));
      if (v.telefono != null) fd.append('Telefono', String(v.telefono));

      const horariosNoCerrados = (v.horarios ?? [])
        .filter((h: any) => !h.cerrado && h.horarioRangos.length > 0);

      const especiales = this.mapDiasConRangos(v.diasEspeciales ?? [], 'especialesRangos', 'cerradoTodoElDia');
      const recurrentes = this.mapDiasConRangos(v.diasRecurrentes ?? [], 'recurrenteRangos', 'cerradoTodoElDia');

      fd.append('Horarios', JSON.stringify(horariosNoCerrados ?? []));
      fd.append('DiasEspeciales', JSON.stringify(especiales ?? []));
      fd.append('DiasRecurrentes', JSON.stringify(recurrentes ?? []));

      // compat: claves anteriores
      fd.append('horariosjson', JSON.stringify(horariosNoCerrados ?? []));
      fd.append('especialjson', JSON.stringify(especiales ?? []));
      fd.append('recurrentejson', JSON.stringify(recurrentes ?? []));

      this.store.dispatch(NegociosActions.create({ formData: fd }));
    }
  }

  private mapDiasConRangos(
    dias: any[],
    rangosKey: string,
    cerradoKey: string
  ) {
    return dias.map((d: any) => {
      const rangos = d[rangosKey] ?? [];
      return {
        ...d,
        [cerradoKey]: rangos.length === 0 ? true : d[cerradoKey],
        [rangosKey]: rangos
      };
    });
  }

  onFileChange(ev: Event) {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { alert('El archivo debe ser una imagen.'); input.value = ''; return; }
    if (file.size > this.MAX_IMAGE_MB * 1024 * 1024) { alert(`Máximo ${this.MAX_IMAGE_MB} MB.`); input.value = ''; return; }
    this.logoFile = file;
    this.isNewLogo = true;
    const reader = new FileReader();
    reader.onload = () => this.logoPreview = String(reader.result);
    reader.readAsDataURL(file);
  }

  quitarLogo() {
    this.logoFile = null;
    this.logoPreview = null;
    this.isNewLogo = false;
  }

  nuevoRango(horaInicio = '', horaFin = '') {
    const inicioNormalizado = normalizarHoraParaInput(horaInicio);
    const finNormalizado = normalizarHoraParaInput(horaFin);

    return this.fb.group({
      horaInicio: this.fb.control(inicioNormalizado, { nonNullable: true, validators: [Validators.required] }),
      horaFin: this.fb.control(finNormalizado, { nonNullable: true, validators: [Validators.required] })
    },
      { validators: validarRangoHoras }
    );
  }

  agregarRangoHorario(diaIndex: number) {
    (this.horarios.at(diaIndex).get('horarioRangos') as FormArray).push(this.nuevoRango('', ''));
  }

  quitarRangoHorario(diaIndex: number, rangoIndex: number) {
    (this.horarios.at(diaIndex).get('horarioRangos') as FormArray).removeAt(rangoIndex);
  }

  nuevoDiaEspecial() {
    return this.fb.group({
      fecha: this.fb.control('', { nonNullable: true, validators: [Validators.required] }),
      cerradoTodoElDia: this.fb.control(true, { nonNullable: true }),
      motivo: this.fb.control(''),
      especialesRangos: this.fb.array([])
    });
  }

  agregarDiaEspecial() {
    const nuevo = this.nuevoDiaEspecial();
    this.diasEspeciales.push(nuevo);

    const idx = this.diasEspeciales.length - 1;
    nuevo.get('cerradoTodoElDia')?.valueChanges.subscribe((cerrado: boolean) => {
      this.toggleRangos(this.diasEspeciales.at(idx), 'especialesRangos', cerrado);
    });
  }

  quitarDiaEspecial(i: number) { this.diasEspeciales.removeAt(i); }

  nuevoDiaRecurrente() {
    return this.fb.group({
      mes: this.fb.control<number | null>(null, { validators: [Validators.min(1), Validators.max(12), Validators.required] }),
      dia: this.fb.control<number | null>(null, { validators: [Validators.min(1), Validators.max(31), Validators.required] }),
      cerradoTodoElDia: this.fb.control(true, { nonNullable: true }),
      motivo: this.fb.control(''),
      recurrenteRangos: this.fb.array([])
    });
  }

  agregarDiaRecurrente() {
    const nuevo = this.nuevoDiaRecurrente();
    this.diasRecurrentes.push(nuevo);

    const idx = this.diasRecurrentes.length - 1;
    nuevo.get('cerradoTodoElDia')?.valueChanges.subscribe((cerrado: boolean) => {
      this.toggleRangos(this.diasRecurrentes.at(idx), 'recurrenteRangos', cerrado);
    });
  }

  quitarDiaRecurrente(i: number) { this.diasRecurrentes.removeAt(i); }

  copiarHorariosATodos(diaIndex: number) {
    const rangosOrigen = this.horarios.at(diaIndex).get('horarioRangos') as FormArray;
    const valores = rangosOrigen.value;
    this.horarios.controls.forEach((ctrl, i) => {
      if (i === diaIndex) return;
      if (this.isCerrado(ctrl)) return;

      const rangosDestino = ctrl.get('horarioRangos') as FormArray;

      rangosDestino.clear();

      valores.forEach((r: any) => {
        rangosDestino.push(this.nuevoRango(r?.horaInicio ?? '', r?.horaFin ?? ''));
      });
    });
  }

  toggleRangos(ctrl: AbstractControl, key: string, cerrado: boolean) {
    const rangos = ctrl.get(key) as FormArray;
    if (!rangos) return;

    if (cerrado) {
      rangos.clear();
      rangos.disable({ emitEvent: false });
    } else {
      rangos.enable({ emitEvent: false });
    }
  }

  get horarios() { return this.form.get('horarios') as FormArray; }
  get diasEspeciales() { return this.form.get('diasEspeciales') as FormArray; }
  get diasRecurrentes() { return this.form.get('diasRecurrentes') as FormArray; }

  isCerrado(diaCtrl: AbstractControl) {
    return diaCtrl.get('cerrado')?.value;
  }

  getHorarioRangos(ctrl: AbstractControl) {
    return (ctrl.get('horarioRangos') as FormArray).controls;
  }

  getEspecialesRangosArray(d: AbstractControl) {
    return d.get('especialesRangos') as FormArray;
  }

  getRecurrentesRangosArray(d: AbstractControl) {
    return d.get('recurrenteRangos') as FormArray;
  }

  attachListeners(): void {
    const configs = [
      { arr: this.horarios, field: 'cerrado', rangos: 'horarioRangos' },
      { arr: this.diasEspeciales, field: 'cerradoTodoElDia', rangos: 'especialesRangos' },
      { arr: this.diasRecurrentes, field: 'cerradoTodoElDia', rangos: 'recurrenteRangos' },
    ];

    configs.forEach(({ arr, field, rangos }) => {
      arr.controls.forEach((ctrl, i) => {
        ctrl.get(field)?.valueChanges.subscribe((cerrado: boolean) => {
          this.toggleRangos(arr.at(i), rangos, cerrado);
        });
      });
    });
  }

  precargarDataRegister() {
    this.form.patchValue({
      nombre: 'Mi Negocio Demo',
      descripcion: 'Un local de prueba para testear el formulario',
      tiempoEntrega: 25,
      activo: true,
      tipoNegocioId: 119
    });

    // --- Ejemplo horario semanal: lunes 09:00-13:00 ---
    const lunes = this.horarios.at(0);
    const rangosLunes = lunes.get('horarioRangos') as FormArray;
    rangosLunes.push(this.nuevoRango('09:00', '13:00'));

    // --- Ejemplo día especial ---
    const diaEspecial = this.nuevoDiaEspecial();
    diaEspecial.patchValue({
      fecha: '2025-12-25',
      cerradoTodoElDia: false,
      motivo: 'Navidad'
    });
    const rangosEspecial = diaEspecial.get('especialesRangos') as FormArray;
    rangosEspecial.push(this.nuevoRango('18:00', '23:00'));

    this.diasEspeciales.push(diaEspecial);

    // --- Ejemplo día recurrente ---
    const diaRecurrente = this.nuevoDiaRecurrente();
    diaRecurrente.patchValue({
      mes: 1,
      dia: 1,
      cerradoTodoElDia: true,
      motivo: 'Año Nuevo'
    });
    this.diasRecurrentes.push(diaRecurrente);

    this.attachListeners();
  }

  get isViewMode(): boolean { return this.applicationMode === Estado.view; }
  get isEditMode(): boolean { return this.applicationMode === Estado.edit; }
  get isRegisterMode(): boolean { return this.applicationMode === Estado.register; }
}

function validarRangoHoras(group: FormGroup) {
  const inicio = group.get('horaInicio')?.value;
  const fin = group.get('horaFin')?.value;

  if (!inicio || !fin) return null;

  const inicioMin = convertirHoraAMinutos(inicio);
  const finMin = convertirHoraAMinutos(fin);

  return inicioMin < finMin ? null : { rangoInvalido: true };
}

function deepDisable(ctrl: AbstractControl) {
  ctrl.disable({ emitEvent: false });
  if (ctrl instanceof FormGroup) {
    Object.values(ctrl.controls).forEach(c => deepDisable(c));
  } else if (ctrl instanceof FormArray) {
    ctrl.controls.forEach(c => deepDisable(c));
  }
}
