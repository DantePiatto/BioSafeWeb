import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Component, inject } from '@angular/core';
import { Table } from '../../../../shared/components/table/table';
import { combineLatest } from 'rxjs';
import { Store } from '@ngrx/store';
import * as PromocionSelector from '../../state/promocion.selectors';
import { PromocionesActions } from '../../state/promocion.action';
import { Router } from '@angular/router';
import { Estado } from '../../../../core/enums/estado-application';
import { negocioIdLocalStorageKey } from '../../../negocios/presentation/negocio/negocio';
import { Alerta } from '../../../../shared';
import { NegocioSelectorComponent } from '../../../../shared/components/negocio-selector/negocio-selector';

@Component({
  selector: 'app-promocion',
  imports: [CommonModule, FormsModule, Alerta, Table, NegocioSelectorComponent],
  templateUrl: './promocion.html',
  styleUrl: './promocion.scss',
})
export class PromocionComponent {
  private store = inject(Store);
  private router = inject(Router);

  public selectedNegocioId: string = '';
  private selectedFilterType: 'negocio' | 'sucursal' = 'negocio';
  selectorResetTrigger = 0;
  Estado = Estado;
  showAlerta = false;
  mensaje = '';
  idEliminar = '';

  vm$ = combineLatest({
    rows: this.store.select(PromocionSelector.selectRows),
    total: this.store.select(PromocionSelector.selectTotal),
    loading: this.store.select(PromocionSelector.selectLoading),
    page: this.store.select(PromocionSelector.selectPage),
    pageSize: this.store.select(PromocionSelector.selectPageSize),
    sort: this.store.select(PromocionSelector.selectSort),
    dir: this.store.select(PromocionSelector.selectDir),
    headers: this.store.select(PromocionSelector.selectHeaders),
  });

  ngOnInit() {
    this.selectorResetTrigger++;
    this.store.dispatch(PromocionesActions.init({ negocioId: '', filterType: 'negocio' }));
  }

  onSearch(search: string) {
    this.store.dispatch(PromocionesActions.changeSearch({ search }));
  }

  onSort(sort: string, dir: 'asc' | 'desc') {
    this.store.dispatch(PromocionesActions.changeSort({ sort, dir }));
  }

  onPage(page: number) {
    this.store.dispatch(PromocionesActions.changePage({ page }));
  }

  onPageSize(pageSize: number) {
    this.store.dispatch(PromocionesActions.changePageSize({ pageSize }));
  }

  onNegocioSelected(event: { id: string; nombre: string; tipo?: 'negocio' | 'sucursal' }): void {
    this.selectedNegocioId = event.id;
    this.selectedFilterType = event.tipo === 'sucursal' ? 'sucursal' : 'negocio';
    localStorage.setItem(negocioIdLocalStorageKey, event.id);
    this.store.dispatch(PromocionesActions.init({ negocioId: event.id, filterType: this.selectedFilterType }));
  }

  agregarPromocion() {
    if (!this.selectedNegocioId) {
      alert('Seleccione un negocio para crear una promoción.');
      return;
    }
    localStorage.removeItem(promocionIdLocalStorageKey);
    localStorage.setItem(negocioIdLocalStorageKey, this.selectedNegocioId);
    this.router.navigate(['/promociones', Estado.register]);
  }

  editar(id: string, sucursalId: string) {
    localStorage.setItem(promocionIdLocalStorageKey, id);
    if (this.selectedNegocioId) {
      localStorage.setItem(negocioIdLocalStorageKey, this.selectedNegocioId);
    }
    this.router.navigate(['/promociones', Estado.edit]);
  }

  ver(id: string) {
    localStorage.setItem(promocionIdLocalStorageKey, id);
    if (this.selectedNegocioId) {
      localStorage.setItem(negocioIdLocalStorageKey, this.selectedNegocioId);
    }
    this.router.navigate(['/promociones', Estado.view]);
  }

  showEliminar(id: string, nombre: string) {
    this.showAlerta = true;
    this.mensaje = `¿Está seguro que desea eliminar la promoción: ${nombre}?`;
    this.idEliminar = id;
  }

  eliminar() {
    this.store.dispatch(PromocionesActions.delete({ id: this.idEliminar }));
    this.showAlerta = false;
  }

  closeAlerta() {
    this.showAlerta = false;
  }

  formatFechaVigencia(fechaInicio: Date, fechaFin: Date): string {
    const inicio = new Date(fechaInicio).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
    });
    const fin = new Date(fechaFin).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    return `${inicio} - ${fin}`;
  }

  isPromocionVigente(fechaInicio: Date, fechaFin: Date): boolean {
    const ahora = new Date();

    const inicio = new Date(fechaInicio);

    // Ajustar fechaFin para que tome fin de día (23:59:59)
    const fin = new Date(fechaFin);
    fin.setHours(23, 59, 59, 999);

    return inicio <= ahora && ahora <= fin;
  }
}

export const promocionIdLocalStorageKey = 'idPromocion';
