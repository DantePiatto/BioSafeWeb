import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { combineLatest } from 'rxjs';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { Table } from '@shared/components/table/table';
import { Alerta } from '../../../../shared';
import { GruposActions } from '../../state/grupo.action';
import * as GrupoSelector from '../../state/grupo.selectors';
import { Estado } from '@core/enums/estado-application';
import { grupoIdLocalStorageKey } from '../form-grupo/form-grupo';
import { negocioIdLocalStorageKey } from '../../../negocios/presentation/negocio/negocio';

@Component({
  selector: 'app-grupo',
  standalone: true,
  imports: [CommonModule, Table, Alerta],
  templateUrl: './grupo.html',
  styleUrl: './grupo.scss'
})
export class GrupoComponent {
  private store = inject(Store);
  private router = inject(Router);

  Estado = Estado;

  showAlerta = false;
  mensaje = '';
  idEliminar = '';

  vm$ = combineLatest({
    rows: this.store.select(GrupoSelector.selectRows),
    total: this.store.select(GrupoSelector.selectTotal),
    loading: this.store.select(GrupoSelector.selectLoading),
    page: this.store.select(GrupoSelector.selectPage),
    pageSize: this.store.select(GrupoSelector.selectPageSize),
    sort: this.store.select(GrupoSelector.selectSort),
    dir: this.store.select(GrupoSelector.selectDir),
    headers: this.store.select(GrupoSelector.selectHeaders),
  });

  ngOnInit(): void {
    const negocioId = localStorage.getItem(negocioIdLocalStorageKey);
    
    if (!negocioId) {
      this.router.navigate(['/negocios']);
      return;
    }

    this.store.dispatch(GruposActions.init());
  }

  onSearch(search: string) {
    this.store.dispatch(GruposActions.changeSearch({ search }));
  }

  onSort(sort: string, dir: 'asc' | 'desc') {
    this.store.dispatch(GruposActions.changeSort({ sort, dir }));
  }

  onPage(page: number) {
    this.store.dispatch(GruposActions.changePage({ page }));
  }

  onPageSize(pageSize: number) {
    this.store.dispatch(GruposActions.changePageSize({ pageSize }));
  }

  agregarGrupo(): void {
    localStorage.removeItem(grupoIdLocalStorageKey);
    this.router.navigate(['negocios/grupos', Estado.register]);
  }

  editar(id: string): void {
    localStorage.setItem(grupoIdLocalStorageKey, id);
    this.router.navigate(['negocios/grupos', Estado.edit]);
  }

  ver(id: string): void {
    localStorage.setItem(grupoIdLocalStorageKey, id);
    this.router.navigate(['negocios/grupos', Estado.view]);
  }

  showEliminar(id: string, nombre: string): void {
    this.showAlerta = true;
    this.mensaje = `¿Está seguro que desea eliminar el grupo: ${nombre}?`;
    this.idEliminar = id;
  }

  eliminar(): void {
    this.store.dispatch(GruposActions.delete({ id: this.idEliminar }));
    this.showAlerta = false;
  }

  closeAlerta(): void {
    this.showAlerta = false;
  }

  volver(): void {
    localStorage.removeItem(negocioIdLocalStorageKey);
    this.router.navigate(['/negocios']);
  }
}
