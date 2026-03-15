import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, forwardRef, inject, OnChanges, SimpleChanges } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Subject, Subscription, debounceTime, distinctUntilChanged, switchMap, of, map, catchError } from 'rxjs';
import { Store } from '@ngrx/store';
import { NegocioFacade } from '../../../features/negocios/application/negocio.facade';
import { SucursalFacade } from '../../../features/sucursales/application/sucursal.facade';
import { SucursalAdministradorResumen } from '../../../features/sucursales/domain/sucursal.model';
import { selectRoleId } from '../../../core/state';
import { RolEnum } from '../../../core/enums/rol-enum';

@Component({
  selector: 'app-negocio-selector',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './negocio-selector.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NegocioSelectorComponent),
      multi: true,
    },
  ],
})
export class NegocioSelectorComponent
  implements OnInit, OnDestroy, OnChanges, ControlValueAccessor {
  private negocioFacade = inject(NegocioFacade);
  private sucursalFacade = inject(SucursalFacade);
  private store = inject(Store);
  private readonly roleIdSignal = this.store.selectSignal(selectRoleId);

  private readonly defaultLabel = 'Negocio';
  private readonly defaultPlaceholder = 'Buscar negocio...';

  @Input() label = this.defaultLabel;
  @Input() placeholder = this.defaultPlaceholder;
  @Input() showTodos = true;
  @Input() required = false;
  @Input() resetTrigger?: any;
  @Input() mode: 'negocio' | 'sucursal' | 'auto' = 'auto';
  @Input() filterByNegocioId?: string;
  @Output() negocioSelected = new EventEmitter<{
    id: string;
    nombre: string;
    tipo?: 'negocio' | 'sucursal';
  }>();

  selectedNegocioId = '';
  selectedNegocioNombre = 'Todos';
  searchTerm = '';
  isDropdownOpen = false;
  negocios: NegocioOption[] = [];
  loading = false;
  private hasLoadedInitialData = false;

  private searchSubject$ = new Subject<{ term: string; timestamp: number }>();
  private subscription?: Subscription;

  private onChange: (value: string) => void = () => { };
  private onTouched: () => void = () => { };

  ngOnInit(): void {
    if (!this.selectedNegocioId && !this.showTodos) {
      this.selectedNegocioNombre = 'Seleccione...';
    }

    this.subscription = this.searchSubject$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(
          (a, b) => a.term === b.term && a.timestamp === b.timestamp
        ),
        switchMap(({ term: searchTerm }) => {
          this.loading = true;
          if (this.shouldLoadSucursales()) {
            const negocioId =
              this.filterByNegocioId && this.filterByNegocioId.trim() !== ''
                ? this.filterByNegocioId
                : undefined;

            // Si hay negocioId, usar endpoint específico
            if (negocioId) {
              return this.sucursalFacade.getByNegocio(negocioId).pipe(
                map((sucursales) =>
                  sucursales
                    .filter((s) =>
                      searchTerm
                        ? s.nombre
                          .toLowerCase()
                          .includes(searchTerm.toLowerCase())
                        : true
                    )
                    .map<NegocioOption>((s) => ({ id: s.id, nombre: s.nombre }))
                ),
                catchError(() => of<NegocioOption[]>([]))
              );
            }

            // Si no hay negocioId, usar endpoint de administrador
            return this.sucursalFacade
              .getPaginationByAdministrador({
                page: 1,
                pageSize: 10,
                search: searchTerm || undefined,
              })
              .pipe(
                map((response) =>
                  this.mapAdministradorResults(response.results)
                ),
                catchError(() => of<NegocioOption[]>([]))
              );
          }

          return this.negocioFacade
            .getPagination({
              page: 1,
              pageSize: 10,
              search: searchTerm,
              sort: 'nombre',
              dir: 'asc',
            })
            .pipe(
              map((result) =>
                result.results.map<NegocioOption>((item) => ({
                  id: item.id,
                  nombre: item.nombre,
                }))
              ),
              catchError(() => of<NegocioOption[]>([]))
            );
        })
      )
      .subscribe((options) => {
        this.negocios = options;
        this.loading = false;
        this.hasLoadedInitialData = true;
      });

    this.loadInitialData();
  }

  private loadInitialData(): void {
    // if (this.isAdministradorSucursal()) return;
    this.searchSubject$.next({ term: '', timestamp: Date.now() });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['showTodos']) {
      if (!this.selectedNegocioId) {
        this.selectedNegocioNombre = this.showTodos ? 'Todos' : 'Seleccione...';
      }
    }

    // if (this.isAdministradorSucursal()) return;
    if (changes['resetTrigger'] && !changes['resetTrigger'].firstChange) {
      this.reset();
    }
    if (changes['filterByNegocioId']) {
      if (!changes['filterByNegocioId'].firstChange) {
        // Resetear selección cuando cambia el filtro
        this.selectedNegocioId = '';
        this.selectedNegocioNombre = this.showTodos ? 'Todos' : 'Seleccione...';
        this.searchTerm = '';
        this.isDropdownOpen = false;
        this.onChange('');
        this.onTouched();
        this.negocioSelected.emit({ id: '', nombre: this.selectedNegocioNombre, tipo: this.currentSelectionType() });
      }
      // Recargar datos con el nuevo filtro
      this.loadInitialData();
    }
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  private reset(): void {
    this.selectedNegocioId = '';
    this.selectedNegocioNombre = this.showTodos ? 'Todos' : 'Seleccione...';
    this.searchTerm = '';
    this.isDropdownOpen = false;
    this.loadInitialData();
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
    if (this.isDropdownOpen && this.negocios.length === 0 && !this.loading) {
      this.loadInitialData();
    }
  }

  closeDropdown(): void {
    this.isDropdownOpen = false;
    if (this.searchTerm) {
      this.searchTerm = '';
      this.loadInitialData();
    }
  }

  onSearchChange(searchTerm: string): void {
    this.searchSubject$.next({ term: searchTerm, timestamp: Date.now() });
  }

  selectNegocio(id: string, nombre: string): void {
    this.selectedNegocioId = id;
    this.selectedNegocioNombre = nombre || 'Todos';
    this.isDropdownOpen = false;
    if (this.searchTerm) {
      this.searchTerm = '';
      this.loadInitialData();
    }

    this.onChange(id);
    this.onTouched();

    this.negocioSelected.emit({ id, nombre, tipo: this.currentSelectionType() });
  }

  clearSelection(): void {
    if (this.showTodos) {
      this.selectNegocio('', 'Todos');
    } else {
      this.selectedNegocioId = '';
      this.selectedNegocioNombre = 'Seleccione...';
      this.isDropdownOpen = false;
      this.onChange('');
      this.onTouched();
      this.negocioSelected.emit({ id: '', nombre: 'Seleccione...', tipo: this.currentSelectionType() });
      if (this.searchTerm) {
        this.searchTerm = '';
        this.loadInitialData();
      }
    }
  }

  writeValue(value: string): void {
    this.selectedNegocioId = value || '';
    if (!value) {
      this.selectedNegocioNombre = this.showTodos ? 'Todos' : 'Seleccione...';
    }
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void { }

  get displayLabel(): string {
    if (this.label && this.label !== this.defaultLabel) {
      return this.label;
    }
    return this.shouldLoadSucursales() ? 'Sucursal' : this.defaultLabel;
  }

  get displayPlaceholder(): string {
    if (this.placeholder && this.placeholder !== this.defaultPlaceholder) {
      return this.placeholder;
    }
    return this.shouldLoadSucursales()
      ? 'Buscar sucursal...'
      : this.defaultPlaceholder;
  }
 
  private isAdministradorSucursal(): boolean {
    const roleId = this.roleIdSignal();
    return roleId != null && Number(roleId) === RolEnum.AdministradorSucursal;
  }

  private shouldLoadSucursales(): boolean {
    if (this.mode === 'sucursal') return true;
    if (this.mode === 'negocio') return false;
    return this.isAdministradorSucursal();
  }

  private mapAdministradorResults(
    results: SucursalAdministradorResumen[]
  ): NegocioOption[] {
    if (this.mode === 'sucursal') {
      return results.map((item) => ({
        id: item.id,
        nombre: item.nombre,
      }));
    }

    const options = new Map<string, string>();
    results.forEach((item) => {
      if (!item) {
        return;
      }
      const optionId = item.negocioId || item.id;
      if (!optionId) {
        return;
      }
      const nombre = item.negocioNombre || item.nombre || 'Negocio';
      if (!options.has(optionId)) {
        options.set(optionId, nombre);
      }
    });

    return Array.from(options.entries()).map(([id, nombre]) => ({
      id,
      nombre,
    }));
  }

  private currentSelectionType(): 'negocio' | 'sucursal' {
    return this.shouldLoadSucursales() ? 'sucursal' : 'negocio';
  }
}

type NegocioOption = {
  id: string;
  nombre: string;
};
