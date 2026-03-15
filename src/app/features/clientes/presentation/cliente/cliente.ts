import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { combineLatest } from 'rxjs';
import * as ClienteSelector from '../../state/clientes.selectors';
import { CommonModule } from '@angular/common';
import { Table } from '../../../../shared/components/table/table';
import { ClientesActions } from '../../state/clientes.action';
import { NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { Cliente } from '../../domain/cliente.model';
import { ClienteProfileComponent } from '../cliente-profile/cliente-profile';

@Component({
  selector: 'app-cliente',
  imports: [CommonModule, Table, NgxMaskPipe, ClienteProfileComponent],
  providers: [provideNgxMask()],
  templateUrl: './cliente.html',
  styleUrl: './cliente.scss'
})
export class ClienteComponent {

  private store = inject(Store);

  selectedCliente: Cliente | null = null;

  showAlerta = false;
  mensaje = '';
  idEliminar = '';

  vm$ = combineLatest({
    rows: this.store.select(ClienteSelector.selectRows),
    total: this.store.select(ClienteSelector.selectTotal),
    loading: this.store.select(ClienteSelector.selectLoading),
    page: this.store.select(ClienteSelector.selectPage),
    pageSize: this.store.select(ClienteSelector.selectPageSize),
    sort: this.store.select(ClienteSelector.selectSort),
    dir: this.store.select(ClienteSelector.selectDir),
    headers: this.store.select(ClienteSelector.selectHeaders),
  });


  ngOnInit() {
    this.store.dispatch(ClientesActions.init());
  }

  onSearch(search: string) { this.store.dispatch(ClientesActions.changeSearch({ search })); }
  onSort(sort: string, dir: 'asc' | 'desc') { this.store.dispatch(ClientesActions.changeSort({ sort, dir })); }
  onPage(page: number) { this.store.dispatch(ClientesActions.changePage({ page })); }
  onPageSize(pageSize: number) { this.store.dispatch(ClientesActions.changePageSize({ pageSize })); }

  selectCliente(cliente: Cliente) {
    this.selectedCliente = cliente;
  }
}
