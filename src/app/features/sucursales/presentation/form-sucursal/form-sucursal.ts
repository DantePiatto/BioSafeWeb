import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormArray, FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Estado } from '@core/enums/estado-application';
import { normalizarHoraParaInput } from '@shared/utils/timeHelper';
import { Store } from '@ngrx/store';
import * as SucursalSelector from '@features/sucursales/state/sucursales/sucursal.selectors';
import { SucursalesActions } from '@features/sucursales/state/sucursales/sucursal.action';
import { filter, take } from 'rxjs';
import { sucursalIdLocalStorageKey } from '../sucursal/sucursal';
import { RegisterSucursalRequest, UpdateSucursalRequest } from '../../domain/sucursal.request';
import { negocioIdLocalStorageKey } from '../../../negocios/presentation/negocio/negocio';
import { TextInputManager } from '@shared/utils/textInputManager';

interface SucursalForm {
  nombre: FormControl<string | null>;
  direccion: FormControl<string | null>;
  telefono: FormControl<string | null>;
  latitud: FormControl<number | null>;
  longitud: FormControl<number | null>;
  activo: FormControl<boolean>;
  horarios: any;        // FormArray de 7 días
  diasEspeciales: any;  // FormArray
  diasRecurrentes: any; // FormArray
}

@Component({
  selector: 'app-form-sucursal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './form-sucursal.html',
})
export class FormSucursal implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private store = inject(Store);
  public inputManager = inject(TextInputManager);

  Estado = Estado;
  applicationMode: Estado = Estado.register;
  restauranteId: string | null = null;
  idSucursal: string | null = null;

  readonly MAX_NOMBRE = 80;
  readonly MAX_DIRECCION = 120;
  readonly MAX_TELEFONO = 9;

  form = this.fb.group<SucursalForm>({
    nombre: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(this.MAX_NOMBRE)] }),
    direccion: this.fb.control('', { validators: [Validators.required, Validators.maxLength(this.MAX_DIRECCION)] }),
    telefono: this.fb.control('', { validators: [Validators.maxLength(this.MAX_TELEFONO)] }),
    latitud: this.fb.control<number | null>(null),
    longitud: this.fb.control<number | null>(null),
    activo: this.fb.control(true, { nonNullable: true }),
    horarios: this.fb.array(
      Array.from({ length: 7 }, (_, i) => this.fb.group({
        diaSemana: this.fb.control(i + 1, { nonNullable: true }),
        cerrado: this.fb.control(false, { nonNullable: true }),
        horarioRangos: this.fb.array([])
      }))
    ),
    diasEspeciales: this.fb.array([]),
    diasRecurrentes: this.fb.array([])
  });

  ngOnInit(): void {
    this.applicationMode = (this.route.snapshot.paramMap.get('mode') as Estado) ?? Estado.register;
    this.restauranteId = localStorage.getItem(negocioIdLocalStorageKey);
    this.idSucursal = localStorage.getItem(sucursalIdLocalStorageKey);
    if (!this.restauranteId && this.applicationMode === Estado.register) {
      alert('Selecciona un negocio antes de crear/editar sucursales.');
      this.router.navigate(['/negocios']);
      return;
    }

    if (this.idSucursal && (this.applicationMode === Estado.edit || this.applicationMode === Estado.view)) {
      this.store.dispatch(SucursalesActions.getOne({ id: this.idSucursal }));
      this.store.select(SucursalSelector.selectForm).pipe(filter(Boolean), take(1)).subscribe(s => {
        this.form.patchValue({
          nombre: s.nombre,
          direccion: s.direccion,
          telefono: s.telefono ?? '',
          latitud: s.latitud ?? null,
          longitud: s.longitud ?? null,
          activo: (s as any).activo ?? true,
        });

        // Cargar horarios/días si el backend los provee en la entidad (placeholder: s as any)
        const src: any = s as any;
        // Horarios
        this.horarios.clear();
        const listaHorarios: any[] = Array.isArray(src.horarios) ? src.horarios : [];
        const sinDiaSemana = listaHorarios.length > 0 && listaHorarios.every(h => h.diaSemana == null);
        for (let i = 0; i < 7; i++) {
          const horarioBackend = sinDiaSemana ? (i === 0 ? { horarioRangos: listaHorarios } : undefined) : listaHorarios.find((h: any) => h.diaSemana === i + 1);
          const horarioFG = this.fb.group({
            diaSemana: this.fb.control(i + 1, { nonNullable: true }),
            cerrado: this.fb.control(!horarioBackend || (horarioBackend.horarioRangos?.length ?? 0) === 0, { nonNullable: true }),
            horarioRangos: this.fb.array([])
          });
          const rangosFA = horarioFG.get('horarioRangos') as any;
          (horarioBackend?.horarioRangos ?? []).forEach((r: any) => {
            const hIni = normalizarHoraParaInput(r.horaInicio);
            const hFin = normalizarHoraParaInput(r.horaFin);
            rangosFA.push(this.nuevoRango(hIni, hFin));
          });
          this.horarios.push(horarioFG);
        }

        // Días Especiales
        this.diasEspeciales.clear();
        (src.diasEspeciales ?? []).forEach((d: any) => {
          const especialesFG = this.fb.group({
            fecha: this.fb.control(d.fecha, Validators.required),
            cerradoTodoElDia: this.fb.control(d.cerradoTodoElDia ?? true, { nonNullable: true }),
            motivo: this.fb.control(d.motivo ?? ''),
            especialesRangos: this.fb.array([])
          });
          const rangosFA = especialesFG.get('especialesRangos') as any;
          (d.especialesRangos ?? []).forEach((r: any) => {
            rangosFA.push(this.nuevoRango(normalizarHoraParaInput(r.horaInicio), normalizarHoraParaInput(r.horaFin)));
          });
          this.diasEspeciales.push(especialesFG);
        });

        // Días Recurrentes
        this.diasRecurrentes.clear();
        (src.diasRecurrentes ?? []).forEach((d: any) => {
          const recurrenteFG = this.fb.group({
            mes: this.fb.control(d.mes, Validators.required),
            dia: this.fb.control(d.dia, Validators.required),
            cerradoTodoElDia: this.fb.control(d.cerradoTodoElDia ?? true, { nonNullable: true }),
            motivo: this.fb.control(d.motivo ?? ''),
            recurrenteRangos: this.fb.array([])
          });
          const rangosFA = recurrenteFG.get('recurrenteRangos') as any;
          (d.recurrenteRangos ?? []).forEach((r: any) => {
            rangosFA.push(this.nuevoRango(normalizarHoraParaInput(r.horaInicio), normalizarHoraParaInput(r.horaFin)));
          });
          this.diasRecurrentes.push(recurrenteFG);
        });

        this.attachListeners();
        if (this.applicationMode === Estado.view) {
          this.form.disable();
        }
      });
    }
  }

  ngOnDestroy(): void {
    localStorage.removeItem(sucursalIdLocalStorageKey);
    localStorage.removeItem(negocioIdLocalStorageKey);
  }

  cancelar() { this.router.navigate(['/sucursales']); }
  guardar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    if (!this.restauranteId) { alert('Seleccione un negocio'); return; }

    const v = this.form.value as any;

    const horariosNoCerrados = (v.horarios ?? [])
      .filter((h: any) => !h.cerrado && (h.horarioRangos?.length ?? 0) > 0)
      .map((h: any) => ({
        diaSemana: h.diaSemana,
        horarioRangos: (h.horarioRangos ?? []).map((r: any) => ({ horaInicio: r.horaInicio, horaFin: r.horaFin }))
      }));

    const mapDiasConRangos = (dias: any[], rangosKey: string, cerradoKey: string) =>
      (dias ?? []).map((d: any) => {
        const rangos = d[rangosKey] ?? [];
        return {
          ...d,
          [cerradoKey]: rangos.length === 0 ? true : d[cerradoKey],
          [rangosKey]: rangos.map((r: any) => ({ horaInicio: r.horaInicio, horaFin: r.horaFin }))
        };
      });

    const payloadBase = {
      Nombre: v.nombre ?? '',
      Direccion: v.direccion ?? '',
      Latitud: v.latitud ?? null,
      Longitud: v.longitud ?? null,
      Telefono: v.telefono ?? null,
      Horarios: horariosNoCerrados,
      DiasEspeciales: mapDiasConRangos(v.diasEspeciales ?? [], 'especialesRangos', 'cerradoTodoElDia'),
      DiasRecurrentes: mapDiasConRangos(v.diasRecurrentes ?? [], 'recurrenteRangos', 'cerradoTodoElDia'),
    };

    if (this.applicationMode === Estado.edit && this.idSucursal) {
      const payload: UpdateSucursalRequest = {
        Id: this.idSucursal,
        Activo: !!v.activo,
        ...payloadBase,
      };
      this.store.dispatch(SucursalesActions.update({ payload }));
    } else {
      const payload: RegisterSucursalRequest = {
        NegocioId: this.restauranteId,
        ...payloadBase,
      };
      this.store.dispatch(SucursalesActions.create({ payload }));
    }
  }

  // Helpers de modo
  get isViewMode() { return this.applicationMode === Estado.view; }

  // Schedules helpers
  nuevoRango(horaInicio = '', horaFin = '') {
    const ini = normalizarHoraParaInput(horaInicio);
    const fin = normalizarHoraParaInput(horaFin);
    return this.fb.group({
      horaInicio: this.fb.control(ini, { nonNullable: true, validators: [Validators.required] }),
      horaFin: this.fb.control(fin, { nonNullable: true, validators: [Validators.required] })
    }, { validators: validarRangoHoras });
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
  agregarDiaRecurrente() { this.diasRecurrentes.push(this.nuevoDiaRecurrente()); }
  quitarDiaRecurrente(i: number) { this.diasRecurrentes.removeAt(i); }

  copiarHorariosATodos(diaIndex: number) {
    const rangosOrigen = this.horarios.at(diaIndex).get('horarioRangos') as any;
    const valores = rangosOrigen.value;
    this.horarios.controls.forEach((ctrl: any, i: number) => {
      if (i === diaIndex) return;
      if (this.isCerrado(ctrl)) return;
      const rangosDestino = ctrl.get('horarioRangos') as any;
      rangosDestino.clear();
      valores.forEach((r: any) => rangosDestino.push(this.nuevoRango(r?.horaInicio ?? '', r?.horaFin ?? '')));
    });
  }

  toggleRangos(ctrl: any, key: string, cerrado: boolean) {
    const rangos = ctrl.get(key) as any;
    if (!rangos) return;
    if (cerrado) { rangos.clear(); rangos.disable({ emitEvent: false }); }
    else { rangos.enable({ emitEvent: false }); }
  }

  get horarios() { return this.form.get('horarios') as any; }
  get diasEspeciales() { return this.form.get('diasEspeciales') as any; }
  get diasRecurrentes() { return this.form.get('diasRecurrentes') as any; }
  isCerrado(diaCtrl: any) { return diaCtrl.get('cerrado')?.value; }
  getHorarioRangos(ctrl: any) { return (ctrl.get('horarioRangos') as any).controls; }
  getEspecialesRangosArray(d: any) { return d.get('especialesRangos') as any; }
  getRecurrentesRangosArray(d: any) { return d.get('recurrenteRangos') as any; }

  attachListeners(): void {
    const configs = [
      { arr: this.horarios, field: 'cerrado', rangos: 'horarioRangos' },
      { arr: this.diasEspeciales, field: 'cerradoTodoElDia', rangos: 'especialesRangos' },
      { arr: this.diasRecurrentes, field: 'cerradoTodoElDia', rangos: 'recurrenteRangos' },
    ];
    configs.forEach(({ arr, field, rangos }) => {
      arr.controls.forEach((ctrl: any, i: number) => {
        ctrl.get(field)?.valueChanges.subscribe((cerrado: boolean) => {
          this.toggleRangos(arr.at(i), rangos, cerrado);
        });
      });
    });
  }
}

function validarRangoHoras(group: any) {
  const inicio = group.get('horaInicio')?.value;
  const fin = group.get('horaFin')?.value;
  if (!inicio || !fin) return null;
  // Comparación simple (cadena HH:mm)
  return inicio < fin ? null : { rangoInvalido: true };
}
