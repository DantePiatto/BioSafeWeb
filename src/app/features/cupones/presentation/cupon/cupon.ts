import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Component, inject } from '@angular/core';
import { Table } from '../../../../shared/components/table/table';
import { combineLatest } from 'rxjs';
import { Store } from '@ngrx/store';
import * as CuponSelector from '../../state/cupon.selectors';
import { CuponesActions } from '../../state/cupon.action';
import { Router } from '@angular/router';
import { Estado } from '../../../../core/enums/estado-application';
import { negocioIdLocalStorageKey } from '../../../negocios/presentation/negocio/negocio';
import { Alerta } from '../../../../shared';
import { NegocioSelectorComponent } from '../../../../shared/components/negocio-selector/negocio-selector';

@Component({
  selector: 'app-cupon',
  imports: [CommonModule, FormsModule, Table, Alerta, NegocioSelectorComponent],
  templateUrl: './cupon.html',
  styleUrl: './cupon.scss'
})
export class CuponComponent {
  private store = inject(Store);
  private router = inject(Router);
  
  public selectedNegocioId: string = '';
  selectorResetTrigger = 0;

  Estado = Estado;
  showAlerta = false;
  mensaje = '';
  idEliminar = '';

  vm$ = combineLatest({
    rows: this.store.select(CuponSelector.selectRows),
    total: this.store.select(CuponSelector.selectTotal),
    loading: this.store.select(CuponSelector.selectLoading),
    page: this.store.select(CuponSelector.selectPage),
    pageSize: this.store.select(CuponSelector.selectPageSize),
    sort: this.store.select(CuponSelector.selectSort),
    dir: this.store.select(CuponSelector.selectDir),
    headers: this.store.select(CuponSelector.selectHeaders),
  });

  ngOnInit() {
    this.selectorResetTrigger++;
    this.store.dispatch(CuponesActions.init({ negocioId: '' }));
  }

  onSearch(search: string) { 
    this.store.dispatch(CuponesActions.changeSearch({ search })); 
  }
  
  onSort(sort: string, dir: 'asc' | 'desc') { 
    this.store.dispatch(CuponesActions.changeSort({ sort, dir })); 
  }
  
  onPage(page: number) { 
    this.store.dispatch(CuponesActions.changePage({ page })); 
  }
  
  onPageSize(pageSize: number) { 
    this.store.dispatch(CuponesActions.changePageSize({ pageSize })); 
  }

  onNegocioSelected(event: { id: string; nombre: string }): void {
    this.selectedNegocioId = event.id;
    localStorage.setItem(negocioIdLocalStorageKey, event.id);
    this.store.dispatch(CuponesActions.init({ negocioId: event.id }));
  }

  agregarCampania() {
    if (!this.selectedNegocioId) {
      this.showAlerta = true;
      this.mensaje = 'Seleccione un negocio para crear una campaña de cupones.';
      return;
    }
    localStorage.setItem(negocioIdLocalStorageKey, this.selectedNegocioId);
    this.router.navigate(['/cupones', Estado.register]);
  }

  verCupones(campaniaId: string) {
    this.router.navigate(['/cupones', campaniaId, 'cupones']);
  }

  editar(id: string, negocioId?: string) {
    if (negocioId) {
      localStorage.setItem(negocioIdLocalStorageKey, negocioId);
    }
    this.router.navigate(['/cupones', Estado.edit, id]);
  }

  ver(id: string) {
    this.router.navigate(['/cupones', Estado.view, id]);
  }

  showEliminar(id: string, nombre: string) {
    this.showAlerta = true;
    this.mensaje = `¿Está seguro que desea eliminar la campaña: ${nombre}?`;
    this.idEliminar = id;
  }

  eliminar() {
    this.store.dispatch(CuponesActions.delete({ id: this.idEliminar }));
    this.showAlerta = false;
  }

  closeAlerta() {
    this.showAlerta = false;
  }

  formatFechaVigencia(fechaInicio: Date, fechaFin: Date): string {
    const inicio = new Date(fechaInicio).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' });
    const fin = new Date(fechaFin).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
    return `${inicio} - ${fin}`;
  }

  isCampaniaVigente(fechaInicio: Date, fechaFin: Date): boolean {
    const ahora = new Date();
    return new Date(fechaInicio) <= ahora && ahora <= new Date(fechaFin);
  }

  getEstadoCampania(fechaInicio: Date, fechaFin: Date): 'proximamente' | 'activa' | 'vencida' {
    const ahora = new Date();
    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);

    if (ahora < inicio) return 'proximamente';
    if (ahora > fin) return 'vencida';
    return 'activa';
  }
}

export const cuponIdLocalStorageKey = 'idCupon';
