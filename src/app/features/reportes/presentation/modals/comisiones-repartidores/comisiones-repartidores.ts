import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, computed } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ReportesActions } from '@features/reportes/state/reportes.action';
import { selectLoadingComisiones, selectComisionesRepartidores, selectErrorComisiones } from '@features/reportes/state/reportes.selectors';
import { dateRangeValidator } from '@shared/utils/date-range.validator';
import { formatDateForInput } from '@shared/utils/timeHelper';
import { NegocioSelectorComponent } from '@shared/components/negocio-selector/negocio-selector';
import { selectRoleId } from '@core/state/auth/auth.selectors';
import { RolEnum } from '@core/enums/rol-enum';

@Component({
  selector: 'app-comisiones-repartidores',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NegocioSelectorComponent],
  templateUrl: './comisiones-repartidores.component.html'
})
export class ComisionesRepartidores implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private roleId = this.store.selectSignal(selectRoleId);

  isLoading = this.store.selectSignal(selectLoadingComisiones);
  errorMessage = this.store.selectSignal(selectErrorComisiones);
  datos = this.store.selectSignal(selectComisionesRepartidores);

  filtrosForm: FormGroup;
  maxDate: string;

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
    
    // Reset sucursal when negocio changes
    this.filtrosForm.get('negocioId')?.valueChanges.subscribe(() => {
      this.filtrosForm.patchValue({ sucursalId: '' });
    });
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

  generarReporte() {
    if (this.filtrosForm.invalid) return;

    const filtros = {
      fechaInicio: new Date(this.filtrosForm.value.fechaInicio),
      fechaFin: new Date(this.filtrosForm.value.fechaFin),
      negocioId: this.filtrosForm.value.negocioId || undefined,
      sucursalId: this.filtrosForm.value.sucursalId || undefined
    };

    this.store.dispatch(ReportesActions.loadComisionesRepartidores({ filtros }));
  }

  getComisionPromedio(comision: number | { source: string; parsedValue: number }): number {
    return typeof comision === 'number' ? comision : comision.parsedValue;
  }

  exportar(formato: 'PDF' | 'EXCEL') {
    const filtros = {
      fechaInicio: new Date(this.filtrosForm.value.fechaInicio),
      fechaFin: new Date(this.filtrosForm.value.fechaFin),
      negocioId: this.filtrosForm.value.negocioId || undefined,
      sucursalId: this.filtrosForm.value.sucursalId || undefined
    };

    this.store.dispatch(ReportesActions.exportar({ 
      tipo: 'comisiones', 
      filtros, 
      formato 
    }));
  }

  formatCurrency(value: number | undefined | null): string {
    if (value == null) return 'S/ 0.00';
    return value.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' });
  }
}
