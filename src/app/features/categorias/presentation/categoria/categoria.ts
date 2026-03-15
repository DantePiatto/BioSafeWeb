import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { combineLatest } from 'rxjs';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { Table } from '../../../../shared/components/table/table';
import { Alerta } from '../../../../shared';
import { CategoriasActions } from '../../state/categoria.action';
import * as CategoriaSelector from '../../state/categoria.selectors';
import { Estado } from '../../../../core/enums/estado-application';
import { categoriaIdLocalStorageKey } from '../form-categoria/form-categoria';

@Component({
  selector: 'app-categoria',
  standalone: true,
  imports: [CommonModule, Table, Alerta],
  templateUrl: './categoria.html',
  styleUrl: './categoria.scss'
})
export class CategoriaComponent {
  private store = inject(Store);
  private router = inject(Router);

  Estado = Estado;

  showAlerta = false;
  mensaje = '';
  idEliminar = '';

  vm$ = combineLatest({
    rows: this.store.select(CategoriaSelector.selectRows),
    total: this.store.select(CategoriaSelector.selectTotal),
    loading: this.store.select(CategoriaSelector.selectLoading),
    page: this.store.select(CategoriaSelector.selectPage),
    pageSize: this.store.select(CategoriaSelector.selectPageSize),
    sort: this.store.select(CategoriaSelector.selectSort),
    dir: this.store.select(CategoriaSelector.selectDir),
    headers: this.store.select(CategoriaSelector.selectHeaders),
  });

  ngOnInit(): void {
    this.store.dispatch(CategoriasActions.init());
  }

  onSearch(search: string) {
    this.store.dispatch(CategoriasActions.changeSearch({ search }));
  }

  onSort(sort: string, dir: 'asc' | 'desc') {
    this.store.dispatch(CategoriasActions.changeSort({ sort, dir }));
  }

  onPage(page: number) {
    this.store.dispatch(CategoriasActions.changePage({ page }));
  }

  onPageSize(pageSize: number) {
    this.store.dispatch(CategoriasActions.changePageSize({ pageSize }));
  }

  agregarCategoria(): void {
    localStorage.removeItem(categoriaIdLocalStorageKey);
    this.router.navigate(['/categorias', Estado.register]);
  }

  editar(id: string): void {
    localStorage.setItem(categoriaIdLocalStorageKey, id);
    this.router.navigate(['/categorias', Estado.edit]);
  }

  ver(id: string): void {
    localStorage.setItem(categoriaIdLocalStorageKey, id);
    this.router.navigate(['/categorias', Estado.view]);
  }

  showEliminar(id: string, nombre: string): void {
    this.showAlerta = true;
    this.mensaje = `Esta seguro que desea eliminar la categoria: ${nombre}?`;
    this.idEliminar = id;
  }

  eliminar(): void {
    this.store.dispatch(CategoriasActions.delete({ id: this.idEliminar }));
    this.showAlerta = false;
  }

  closeAlerta(): void {
    this.showAlerta = false;
  }
}
