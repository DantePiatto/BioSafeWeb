import { CommonModule, NgIf, NgFor } from '@angular/common';
import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ReportesActions } from '@features/reportes/state/reportes.action';
import { selectLoadingVentas, selectVentasPorPeriodo, selectErrorVentas } from '../../../state/reportes.selectors';
import { dateRangeValidator } from '@shared/utils/date-range.validator';
import { selectRoleId } from '@core/state/auth/auth.selectors';
import { RolEnum } from '@core/enums/rol-enum';
import { NegocioSelectorComponent } from '@shared/components/negocio-selector/negocio-selector';
import { formatDateForInput } from '@shared/utils/timeHelper';

@Component({
  selector: 'app-ventas-por-periodo',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgIf, NgFor, NegocioSelectorComponent],
  templateUrl: './ventas-por-periodo.component.html'
})
export class VentasPorPeriodo implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private roleId = this.store.selectSignal(selectRoleId);

  isLoading = this.store.selectSignal(selectLoadingVentas);
  errorMessage = this.store.selectSignal(selectErrorVentas);
  datos = this.store.selectSignal(selectVentasPorPeriodo);

  filtrosForm: FormGroup;
  maxDate: string;

  selectedNegocioId = signal<string>('');

  get role() { return Number(this.roleId()); }
  get isAdministrador() { return this.role === RolEnum.Administrador; }
  get isAdministradorNegocio() { return this.role === RolEnum.AdministradorNegocio; }
  get isAdministradorSucursal() { return this.role === RolEnum.AdministradorSucursal; }

  readonly showNegocioFilter = computed(() => this.isAdministrador || this.isAdministradorNegocio);
  readonly showSucursalFilter = computed(() => {
     // Mostrar siempre si es admin sucursal o admin negocio
     if (this.isAdministradorSucursal || this.isAdministradorNegocio) return true;
     // Si es admin global, mostrar siempre (incluso sin negocio seleccionado, para ver todas)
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
      agrupacion: ['DIARIO', Validators.required],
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
    // Reset sucursal when negocio changes
    this.filtrosForm.patchValue({ sucursalId: '' });
  }

  generarReporte() {
    if (this.filtrosForm.invalid) return;

    const filtros = {
      fechaInicio: new Date(this.filtrosForm.value.fechaInicio),
      fechaFin: new Date(this.filtrosForm.value.fechaFin),
      agrupacion: this.filtrosForm.value.agrupacion,
      negocioId: this.filtrosForm.value.negocioId,
      sucursalId: this.filtrosForm.value.sucursalId
    };

    this.store.dispatch(ReportesActions.loadVentasPorPeriodo({ filtros }));
  }

  exportar(formato: 'PDF' | 'EXCEL') {
    const filtros = {
      fechaInicio: new Date(this.filtrosForm.value.fechaInicio),
      fechaFin: new Date(this.filtrosForm.value.fechaFin),
      agrupacion: this.filtrosForm.value.agrupacion,
      negocioId: this.filtrosForm.value.negocioId,
      sucursalId: this.filtrosForm.value.sucursalId
    };

    this.store.dispatch(ReportesActions.exportar({ 
      tipo: 'ventas', 
      filtros, 
      formato 
    }));
  }

  formatCurrency(value: number | undefined | null): string {
    if (value == null) return 'S/ 0.00';
    return value.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' });
  }
}
