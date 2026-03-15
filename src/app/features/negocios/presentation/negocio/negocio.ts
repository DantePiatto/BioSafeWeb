import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Table } from '../../../../shared/components/table/table';
import { combineLatest } from 'rxjs';
import { Store } from '@ngrx/store';
import * as RestaurantSelector from '../../state/negocios.selectors';
import { NegociosActions } from '../../state/negocios.action';
import { Router } from '@angular/router';
import { Estado } from '../../../../core/enums/estado-application';
import { RolEnum } from '../../../../core/enums/rol-enum';
import { selectRoleId } from '../../../../core/state';
import { AsignarUsuarioActions } from '../../../asignarUsuario/state/asignarUsuario.action';

@Component({
  selector: 'app-negocio',
  imports: [CommonModule, Table],
  templateUrl: './negocio.html',
  styleUrl: './negocio.scss'
})
export class NegocioComponent {

  private store = inject(Store);
  private router = inject(Router);
  private readonly roleIdSignal = this.store.selectSignal(selectRoleId);
  readonly isBusinessAdmin = computed(() => Number(this.roleIdSignal()) === RolEnum.AdministradorNegocio);
  readonly isAdmin = computed(() => Number(this.roleIdSignal()) === RolEnum.Administrador);
  Estado = Estado;

  vm$ = combineLatest({
    rows: this.store.select(RestaurantSelector.selectRows),
    total: this.store.select(RestaurantSelector.selectTotal),
    loading: this.store.select(RestaurantSelector.selectLoading),
    page: this.store.select(RestaurantSelector.selectPage),
    pageSize: this.store.select(RestaurantSelector.selectPageSize),
    sort: this.store.select(RestaurantSelector.selectSort),
    dir: this.store.select(RestaurantSelector.selectDir),
    headers: this.store.select(RestaurantSelector.selectHeaders),
  });

  ngOnInit() {
    localStorage.removeItem(negocioIdLocalStorageKey);
    localStorage.removeItem(negocioNombreLocalStorageKey);
    
    this.store.dispatch(NegociosActions.init());
  }

  onSearch(search: string) { this.store.dispatch(NegociosActions.changeSearch({ search })); }
  onSort(sort: string, dir: 'asc' | 'desc') { this.store.dispatch(NegociosActions.changeSort({ sort, dir })); }
  onPage(page: number) { this.store.dispatch(NegociosActions.changePage({ page })); }
  onPageSize(pageSize: number) { this.store.dispatch(NegociosActions.changePageSize({ pageSize })); }

  agregarRestaurante() {
    localStorage.removeItem(negocioIdLocalStorageKey);
    this.router.navigate(['/negocios', Estado.register]);
  }

  agregarGrupo(id: string) {
    localStorage.setItem(negocioIdLocalStorageKey, id);
    this.router.navigate(['/negocios/grupos']);
  }

  editar(id: string) {
    localStorage.setItem(negocioIdLocalStorageKey, id);
    this.router.navigate(['/negocios', Estado.edit]);
  }

  ver(id: string) {
    localStorage.setItem(negocioIdLocalStorageKey, id);
    this.router.navigate(['/negocios', Estado.view]);
  }

  verProductos(id: string, nombre: string) {
    localStorage.setItem(negocioIdLocalStorageKey, id);
    localStorage.setItem(negocioNombreLocalStorageKey, nombre);
    
    this.router.navigate(['/negocios/productos']);
  }

  asignarUsuario(nombre: string, id: string) {    
    this.store.dispatch(AsignarUsuarioActions.changeModeUse({ mode: 'negocio' }));
    localStorage.setItem(negocioIdLocalStorageKey, id);
    localStorage.setItem(negocioNombreLocalStorageKey, nombre);
    this.router.navigate(['/negocios/asignar-usuario']);
  }
}

export const negocioIdLocalStorageKey = 'idNegocio';
export const negocioNombreLocalStorageKey = 'nombreNegocio';
