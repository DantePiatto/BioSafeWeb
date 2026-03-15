import { NgFor, NgIf } from '@angular/common';
import { Component, computed, inject, signal, Type, ViewChild, ViewContainerRef, ComponentRef, AfterViewChecked, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ReportesService } from '../../application/reportes.service';
import { ReportDefinition, ReportExportAction, ReportFilterOption, ReportModuleDefinition } from '../../domain/reportes.model';
import { ComisionesRepartidores } from '../modals/comisiones-repartidores/comisiones-repartidores';
import { VentasPorPeriodo } from '../modals/ventas-por-periodo/ventas-por-periodo';
import { ProductosMasVendidos } from '../modals/productos-mas-vendidos/productos-mas-vendidos';
import { EstadoPedidos } from '../modals/estado-pedidos/estado-pedidos';
import { RendimientoSucursales } from '../modals/rendimiento-sucursales/rendimiento-sucursales';
import { ReportesActions } from '@features/reportes/state/reportes.action';
import { selectLoadingExport } from '@features/reportes/state/reportes.selectors';
import { NegocioFacade } from '@features/negocios/application/negocio.facade';
import { SucursalFacade } from '@features/sucursales/application/sucursal.facade';
import { selectRoleId } from '@core/state/auth/auth.selectors';
import { RolEnum } from '@core/enums/rol-enum';

type ExportStatus = 'idle' | 'loading' | 'success' | 'error';
type ActionMode = 'download' | 'preview';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [
    NgIf, 
    NgFor, 
    ReactiveFormsModule
  ],
  templateUrl: './reportes.html',
  styleUrl: './reportes.scss',
})
export class ReportesComponent implements AfterViewChecked, OnInit, OnDestroy {
  private reportesService = inject(ReportesService);
  private store = inject(Store);
  private formBuilder = inject(FormBuilder);
  private negocioFacade = inject(NegocioFacade);
  private sucursalFacade = inject(SucursalFacade);

  private roleId = this.store.selectSignal(selectRoleId);
  
  get role() { return Number(this.roleId()); }
  get isAdministrador() { return this.role === RolEnum.Administrador; }
  get isAdministradorNegocio() { return this.role === RolEnum.AdministradorNegocio; }

  @ViewChild('previewContainer', { read: ViewContainerRef }) 
  previewContainer!: ViewContainerRef;

  modules = signal<ReportModuleDefinition[]>(this.reportesService.getModules());
  expandedReportId = signal<string | null>(null);
  isPreviewModalOpen = signal<boolean>(false);
  negociosOptions = signal<{value: string, label: string}[]>([]);
  sucursalesOptions = signal<{value: string, label: string}[]>([]);

  private currentComponentRef: ComponentRef<any> | null = null;
  private pendingComponentType: Type<any> | null = null;
  private pendingComponentInputs: any = null;
  private readonly downloadState = signal<Record<string, ExportStatus>>({});
  private readonly forms = new Map<string, FormGroup>();
  readonly isEmpty = computed(() => this.modules().length === 0);

  loadingExport = this.store.selectSignal(selectLoadingExport);

  private readonly componentMap: Record<string, Type<any>> = {
    'comisiones-repartidores': ComisionesRepartidores,
    'ventas-por-periodo': VentasPorPeriodo,
    'productos-mas-vendidos': ProductosMasVendidos,
    'estado-pedidos': EstadoPedidos,
    'rendimiento-sucursales': RendimientoSucursales
  };

  private readonly exportMap: Record<string, string> = {
    'comisiones-repartidores': 'comisiones',
    'ventas-por-periodo': 'ventas',
    'productos-mas-vendidos': 'productos',
    'estado-pedidos': 'pedidos',
    'rendimiento-sucursales': 'sucursales'
  };

  trackBySection = (_: number, section: ReportModuleDefinition) => section.section;
  trackByReport = (_: number, report: ReportDefinition) => report.id;
  trackByExport = (_: number, action: ReportExportAction) => action.endpoint;

  ngOnInit(): void {
    this.store.dispatch(ReportesActions.reset());
    this.loadOptions();
  }

  private loadOptions() {
    // Cargar Negocios (para Admin y AdminNegocio)
    if (this.isAdministrador || this.isAdministradorNegocio) {
      this.negocioFacade.getPagination({ page: 1, pageSize: 1000 }).subscribe(resp => {
        if (resp.results) {
          const options = resp.results.map(n => ({ value: n.id, label: n.nombre }));
          if (this.isAdministrador) {
            options.unshift({ value: 'todos', label: 'Todos' });
          }
          this.negociosOptions.set(options);
        }
      });
    }

    // Cargar Sucursales (para todos, pero filtrado dinamicamente)
    this.cargarSucursales();
  }

  cargarSucursales(negocioId?: string) {
    if (negocioId) {
      this.sucursalFacade.getByNegocio(negocioId).subscribe(sucursales => {
        this.sucursalesOptions.set(sucursales.map(s => ({ value: s.id, label: s.nombre })));
      });
    } else {
      // Si no hay negocio seleccionado, cargar todas las disponibles para el usuario
      // Para Admin: Todas
      // Para AdminNegocio: Todas las de sus negocios
      // Para AdminSucursal: Sus sucursales asignadas
      this.sucursalFacade.getPaginationByAdministrador({ page: 1, pageSize: 1000 }).subscribe(resp => {
        if (resp.results) {
          this.sucursalesOptions.set(resp.results.map(s => ({ value: s.id, label: s.nombre })));
        }
      });
    }
  }

  onNegocioChange(negocioId: string | null) {
    if (negocioId && negocioId !== 'todos') {
      this.cargarSucursales(negocioId);
    } else {
      this.cargarSucursales();
    }
    
    // Limpiar selección de sucursal en el formulario si es necesario
    // Esto depende de cómo se maneje el formulario dinámico
  }

  ngAfterViewChecked(): void {
    if (this.pendingComponentType && this.previewContainer && !this.currentComponentRef) {
      this.loadDynamicComponent(this.pendingComponentType, this.pendingComponentInputs);
      this.pendingComponentType = null;
      this.pendingComponentInputs = null;
    }
  }

  toggleReport(reportId: string): void {
    this.expandedReportId.update(current => (current === reportId ? null : reportId));
  }

  isExpanded(reportId: string): boolean {
    return this.expandedReportId() === reportId;
  }

  getForm(exportAction: ReportExportAction): FormGroup {
    const existing = this.forms.get(exportAction.endpoint);
    if (existing) {
      return existing;
    }

    const controls = exportAction.filters?.reduce<Record<string, any>>((acc, filter) => {
      const isNegocio = filter.id === 'negocio';
      const validators = (filter.required || isNegocio) ? [Validators.required] : [];
      if (filter.type === 'dateRange') {
        acc[`${filter.id}Desde`] = ['', validators];
        acc[`${filter.id}Hasta`] = ['', validators];
        return acc;
      }
      if (filter.type === 'multiSelect') {
        acc[filter.id] = [[], validators];
        return acc;
      }
      acc[filter.id] = ['', validators];
      return acc;
    }, {}) ?? {};

    const form = this.formBuilder.group(controls, { 
      validators: this.dateRangeValidator(exportAction.filters ?? [])
    });
    this.forms.set(exportAction.endpoint, form);
    return form;
  }

  private dateRangeValidator(filters: ReportFilterOption[]) {
    return (group: FormGroup) => {
      const dateRangeFilter = filters.find(f => f.type === 'dateRange');
      if (!dateRangeFilter) return null;

      const desde = group.get(`${dateRangeFilter.id}Desde`)?.value;
      const hasta = group.get(`${dateRangeFilter.id}Hasta`)?.value;

      if (desde && hasta && new Date(desde) > new Date(hasta)) {
        return { dateRangeInvalid: true };
      }
      return null;
    };
  }

  getFieldError(form: FormGroup, fieldName: string): string | null {
    const control = form.get(fieldName);
    if (!control || !control.touched || !control.errors) return null;

    if (control.errors['required']) return 'Este campo es requerido';
    return null;
  }

  getFormError(form: FormGroup): string | null {
    if (!form.touched && !form.dirty) return null;
    if (form.errors?.['dateRangeInvalid']) {
      return 'La fecha inicial debe ser menor que la fecha final';
    }
    return null;
  }

  getStatus(exportAction: ReportExportAction): ExportStatus {
    return this.downloadState()[exportAction.endpoint] ?? 'idle';
  }

  executeAction(exportAction: ReportExportAction, mode: ActionMode): void {
    const form = this.getForm(exportAction);
    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }

    if (mode === 'download') {
      this.exportReport(exportAction);
    } else {
      this.previewReport(exportAction);
    }
  }

  exportReport(exportAction: ReportExportAction): void {
    const form = this.getForm(exportAction);
    const filtros = this.buildFiltros(exportAction, form);

    const componentKey = this.getComponentKey(exportAction.endpoint);
    const tipoReporte = componentKey ? this.exportMap[componentKey] : null;

    if (!tipoReporte) {
      this.updateStatus(exportAction, 'error');
      return;
    }

    this.store.dispatch(ReportesActions.exportar({ 
      tipo: tipoReporte, 
      filtros, 
      formato: 'EXCEL' 
    }));
  }

  openPreview(exportAction: ReportExportAction, usarForm: boolean = true): void {
    this.store.dispatch(ReportesActions.reset());
    this.updateStatus(exportAction, 'loading');
    
    const componentKey = this.getComponentKey(exportAction.endpoint);
    const componentType = componentKey ? this.componentMap[componentKey] : null;
    
    if (componentType) {
      let filtros;
      if (usarForm) {
        const form = this.getForm(exportAction);
        filtros = this.buildFiltros(exportAction, form);
      } else {
        filtros = {
          fechaInicio: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          fechaFin: new Date()
        };
      }
      
      this.pendingComponentType = componentType;
      this.pendingComponentInputs = filtros;
      this.isPreviewModalOpen.set(true);
      this.updateStatus(exportAction, 'idle');
    } else {
      this.updateStatus(exportAction, 'error');
    }
  }

  openPreviewDirectly(exportAction: ReportExportAction): void {
    this.openPreview(exportAction, false);
  }

  previewReport(exportAction: ReportExportAction): void {
    this.openPreview(exportAction, true);
  }

  private loadDynamicComponent(componentType: Type<any>, inputs?: any): void {
    if (!this.previewContainer) return;
    
    this.previewContainer.clear();
    if (this.currentComponentRef) {
      this.currentComponentRef.destroy();
    }
    
    this.currentComponentRef = this.previewContainer.createComponent(componentType);
    
    if (inputs && this.currentComponentRef) {
      const instance = this.currentComponentRef.instance;
      Object.keys(inputs).forEach(key => {
        instance[key] = inputs[key];
      });
    }
    
    if (this.currentComponentRef) {
      this.currentComponentRef.changeDetectorRef.detectChanges();
    }
  }

  closePreview(): void {
    this.isPreviewModalOpen.set(false);
    this.pendingComponentType = null;
    if (this.currentComponentRef) {
      this.currentComponentRef.destroy();
      this.currentComponentRef = null;
    }
    if (this.previewContainer) {
      this.previewContainer.clear();
    }
    this.store.dispatch(ReportesActions.reset());
  }

  ngOnDestroy(): void {
    this.store.dispatch(ReportesActions.reset());
  }

  isPreviewOpen(): boolean {
    return this.isPreviewModalOpen();
  }

  private getComponentKey(endpoint: string): string | null {
    const entries = Object.entries(this.componentMap);
    for (const [key] of entries) {
      if (endpoint.includes(key)) return key;
    }
    return null;
  }

  private buildFiltros(exportAction: ReportExportAction, form: FormGroup) {
    const filters = exportAction.filters ?? [];
    const dateRangeFilter = filters.find(f => f.type === 'dateRange');
    
    const fechaInicio = dateRangeFilter 
      ? new Date(form.get(`${dateRangeFilter.id}Desde`)?.value)
      : new Date();
    
    const fechaFin = dateRangeFilter 
      ? new Date(form.get(`${dateRangeFilter.id}Hasta`)?.value)
      : new Date();

    const negocioValue = form.get('negocio')?.value;

    return {
      fechaInicio,
      fechaFin,
      sucursalId: form.get('sucursal')?.value,
      negocioId: negocioValue === 'todos' ? undefined : negocioValue,
      repartidorId: form.get('repartidor')?.value,
      agrupacion: form.get('agrupacion')?.value as 'DIARIO' | 'SEMANAL' | 'MENSUAL',
      top: form.get('top')?.value ? parseInt(form.get('top')!.value) : undefined
    };
  }

  private updateStatus(exportAction: ReportExportAction, status: ExportStatus): void {
    this.downloadState.update(state => ({
      ...state,
      [exportAction.endpoint]: status,
    }));
  }

  getFilterPlaceholder(filter: ReportFilterOption): string {
    switch (filter.type) {
      case 'dateRange':
        return 'Selecciona un rango de fechas';
      case 'select':
        return 'Selecciona una opción';
      case 'multiSelect':
        return 'Selecciona una o varias opciones';
      default:
        return 'Ingrese un valor';
    }
  }

  getOptions(filterId: string): {value: string, label: string}[] {
    if (filterId === 'negocio') return this.negociosOptions();
    if (filterId === 'sucursal') return this.sucursalesOptions();
    if (filterId === 'agrupacion') return [
        { value: 'DIARIO', label: 'Diario' },
        { value: 'SEMANAL', label: 'Semanal' },
        { value: 'MENSUAL', label: 'Mensual' }
    ];
    return [];
  }
}
