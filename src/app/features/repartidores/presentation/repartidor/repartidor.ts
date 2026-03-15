import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { combineLatest } from 'rxjs';
import { RepartidoresActions } from '../../state/repartidores.action';
import * as RepartidorSelector from '../../state/repartidores.selectors';
import { CommonModule } from '@angular/common';
import { Table } from '../../../../shared/components/table/table';
import { Alerta } from '../../../../shared';
import { Estado } from '../../../../core/enums/estado-application';
import { NgxMaskPipe, provideNgxMask } from 'ngx-mask';

@Component({
  selector: 'app-repartidor',
  imports: [CommonModule, Alerta, Table, NgxMaskPipe],
  providers: [provideNgxMask()],
  templateUrl: './repartidor.html',
  styleUrl: './repartidor.scss'
})
export class RepartidorComponent {

  private store = inject(Store);
  private router = inject(Router);

  Estado = Estado;

  showAlerta = false;
  mensaje = '';
  idEliminar = '';

  vm$ = combineLatest({
    rows: this.store.select(RepartidorSelector.selectRows),
    total: this.store.select(RepartidorSelector.selectTotal),
    loading: this.store.select(RepartidorSelector.selectLoading),

    page: this.store.select(RepartidorSelector.selectPage),
    pageSize: this.store.select(RepartidorSelector.selectPageSize),
    
    sort: this.store.select(RepartidorSelector.selectSort),
    dir: this.store.select(RepartidorSelector.selectDir),
    headers: this.store.select(RepartidorSelector.selectHeaders),
  });

  ngOnInit() {
    this.store.dispatch(RepartidoresActions.init());
  }

  onSearch(search: string) { this.store.dispatch(RepartidoresActions.changeSearch({ search })); }
  onSort(sort: string, dir: 'asc' | 'desc') { this.store.dispatch(RepartidoresActions.changeSort({ sort, dir })); }
  onPage(page: number) { this.store.dispatch(RepartidoresActions.changePage({ page })); }
  onPageSize(pageSize: number) { this.store.dispatch(RepartidoresActions.changePageSize({ pageSize })); }

  agregarRepartidor() {
    localStorage.removeItem(repartidorIdLocalStorageKey);
    this.router.navigate(['/repartidores', Estado.register]);
  }

  editar(id: string) {
    localStorage.setItem(repartidorIdLocalStorageKey, id);
    this.router.navigate(['/repartidores', Estado.edit]);
  }

  ver(id: string) {
    localStorage.setItem(repartidorIdLocalStorageKey, id);
    this.router.navigate(['/repartidores', Estado.view]);
  }

  showEliminar(id: string, nombreCompleto: string) {    
    this.showAlerta = true;
    this.mensaje = "Esta seguro que desea eliminar al repartidor: " + nombreCompleto + " ?";
    this.idEliminar = id;
  }

  eliminar() {
    this.store.dispatch(RepartidoresActions.delete({ id: this.idEliminar }));
    this.showAlerta = false;
  }

  closeAlerta() {
    this.showAlerta = false;
  }
}

export const repartidorIdLocalStorageKey = 'idRepartidor';
