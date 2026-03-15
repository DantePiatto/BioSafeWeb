import { CommonModule, NgIf, NgFor } from '@angular/common';
import { Component, inject, computed, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ReportesActions } from '@features/reportes/state/reportes.action';
import { selectLoadingPedidos, selectEstadoPedidos, selectErrorPedidos } from '@features/reportes/state/reportes.selectors';
import { dateRangeValidator } from '@shared/utils/date-range.validator';
import { selectRoleId } from '@core/state/auth/auth.selectors';
import { RolEnum } from '@core/enums/rol-enum';
import { NegocioSelectorComponent } from '@shared/components/negocio-selector/negocio-selector';
import { formatDateForInput } from '@shared/utils/timeHelper';

@Component({
  selector: 'app-estado-pedidos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgIf, NgFor, NegocioSelectorComponent],
  templateUrl: './estado-pedidos.component.html'
})
export class EstadoPedidos implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private roleId = this.store.selectSignal(selectRoleId);

  isLoading = this.store.selectSignal(selectLoadingPedidos);
  errorMessage = this.store.selectSignal(selectErrorPedidos);
  datos = this.store.selectSignal(selectEstadoPedidos);

  private readonly palette = ['#fb923c', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#818cf8', '#f472b6', '#14b8a6'];

  maxCantidad = computed(() => {
    const estados = this.datos()?.estados ?? [];
    const max = Math.max(...estados.map((e) => e.cantidad), 0);
    return max === 0 ? 1 : max;
  });

  filtrosForm: FormGroup;
  maxDate: string;

  selectedNegocioId = signal<string>('');

  get role() { return Number(this.roleId()); }
  get isAdministrador() { return this.role === RolEnum.Administrador; }
  get isAdministradorNegocio() { return this.role === RolEnum.AdministradorNegocio; }
  get isAdministradorSucursal() { return this.role === RolEnum.AdministradorSucursal; }

  readonly showNegocioFilter = computed(() => this.isAdministrador || this.isAdministradorNegocio);
  readonly showSucursalFilter = computed(() => {
     if (this.isAdministradorSucursal || this.isAdministradorNegocio) return true;
     if (this.isAdministrador) return true;
     return false;
  });

  readonly showTodosNegocio = computed(() => {
    return this.isAdministrador;
  });

  readonly showTodosSucursal = computed(() => {
    return !this.isAdministradorSucursal;
  });

  constructor() {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    this.maxDate = formatDateForInput(today);
    
    this.filtrosForm = this.fb.group({
      fechaInicio: [formatDateForInput(firstDay), Validators.required],
      fechaFin: [formatDateForInput(today), Validators.required],
      negocioId: [''],
      sucursalId: ['']
    }, { validators: [dateRangeValidator(), this.requiredFiltersValidator.bind(this)] });
  }

  private requiredFiltersValidator(control: AbstractControl): ValidationErrors | null {
    const negocioId = control.get('negocioId')?.value;
    const sucursalId = control.get('sucursalId')?.value;
    
    if (this.isAdministradorNegocio && !negocioId) {
      return { negocioRequerido: true };
    }
    
    if (this.isAdministradorSucursal && !sucursalId) {
      return { sucursalRequerida: true };
    }
    
    return null;
  }

  get filtrosInvalidos(): boolean {
    return this.filtrosForm.hasError('negocioRequerido') || this.filtrosForm.hasError('sucursalRequerida');
  }

  ngOnInit(): void {
  }

  onNegocioSelected(event: { id: string; nombre: string }) {
    this.selectedNegocioId.set(event.id);
    this.filtrosForm.patchValue({ sucursalId: '' });
  }

  generarReporte() {
    if (this.filtrosForm.invalid) return;

    const filtros = {
      fechaInicio: new Date(this.filtrosForm.value.fechaInicio),
      fechaFin: new Date(this.filtrosForm.value.fechaFin),
      negocioId: this.filtrosForm.value.negocioId,
      sucursalId: this.filtrosForm.value.sucursalId
    };

    this.store.dispatch(ReportesActions.loadEstadoPedidos({ filtros }));
  }

  exportar(formato: 'PDF' | 'EXCEL') {
    const filtros = {
      fechaInicio: new Date(this.filtrosForm.value.fechaInicio),
      fechaFin: new Date(this.filtrosForm.value.fechaFin),
      negocioId: this.filtrosForm.value.negocioId,
      sucursalId: this.filtrosForm.value.sucursalId
    };

    this.store.dispatch(ReportesActions.exportar({ 
      tipo: 'pedidos', 
      filtros, 
      formato 
    }));
  }

  getBarHeight(value: number, max: number): string {
    if (max <= 0) return '0%';
    return `${(value / max) * 100}%`;
  }

  getColor(index: number): string {
    return this.palette[index % this.palette.length];
  }

  formatPercent(value: number): string {
    return `${value.toFixed(2)}%`;
  }
}
