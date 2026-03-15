import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Estado } from '../../../../core/enums/estado-application';
import { Table } from '../../../../shared/components/table/table';
import { combineLatest } from 'rxjs';
import { Store } from '@ngrx/store';
import * as SucursalSelector from '@features/sucursales/state/sucursales/sucursal.selectors';
import { SucursalesActions } from '@features/sucursales/state/sucursales/sucursal.action';
import { negocioIdLocalStorageKey } from '../../../negocios/presentation/negocio/negocio';
import { RolEnum } from '../../../../core/enums/rol-enum';
import { selectRoleId } from '../../../../core/state';
import { NegocioSelectorComponent } from '../../../../shared/components/negocio-selector/negocio-selector';
import { NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { AsignarUsuarioActions } from '../../../asignarUsuario/state/asignarUsuario.action';

@Component({
  selector: 'app-sucursal',
  standalone: true,
  imports: [CommonModule, FormsModule, Table, NegocioSelectorComponent, NgxMaskPipe],
  providers: [provideNgxMask()],
  templateUrl: './sucursal.html',
})
export class SucursalComponent {
  private router = inject(Router);
  private store = inject(Store);
  private readonly roleIdSignal = this.store.selectSignal(selectRoleId);

  Estado = Estado;
  selectedRestauranteId: string = '';
  selectorResetTrigger = 0;
  readonly isBranchAdmin = computed(() => Number(this.roleIdSignal()) === RolEnum.AdministradorSucursal);

  vm$ = combineLatest({
    rows: this.store.select(SucursalSelector.selectRows),
    total: this.store.select(SucursalSelector.selectTotal),
    loading: this.store.select(SucursalSelector.selectLoading),
    page: this.store.select(SucursalSelector.selectPage),
    pageSize: this.store.select(SucursalSelector.selectPageSize),
    sort: this.store.select(SucursalSelector.selectSort),
    dir: this.store.select(SucursalSelector.selectDir),
    headers: this.store.select(SucursalSelector.selectHeaders),
  });

  ngOnInit() {
    this.selectedRestauranteId = '';
    this.selectorResetTrigger++;
    this.store.dispatch(SucursalesActions.init({ restauranteId: '' }));
  }

  onSearch(search: string) { this.store.dispatch(SucursalesActions.changeSearch({ search })); }
  onSort(sort: string, dir: 'asc' | 'desc') { this.store.dispatch(SucursalesActions.changeSort({ sort, dir })); }
  onPage(page: number) { this.store.dispatch(SucursalesActions.changePage({ page })); }
  onPageSize(pageSize: number) { this.store.dispatch(SucursalesActions.changePageSize({ pageSize })); }

  agregar() {
    if (!this.selectedRestauranteId) {
      return;
    }
    this.router.navigate(['/sucursales', Estado.register]);
  }

  editar(id: string, idNegocio: string) {
    localStorage.setItem(sucursalIdLocalStorageKey, id);
    localStorage.setItem(negocioIdLocalStorageKey, idNegocio);
    this.router.navigate(['/sucursales', Estado.edit]);
  }

  ver(id: string) {
    localStorage.setItem(sucursalIdLocalStorageKey, id);
    this.router.navigate(['/sucursales', Estado.view]);
  }

  onNegocioSelected(event: { id: string; nombre: string }): void {
    this.selectedRestauranteId = event.id;
    localStorage.setItem(negocioIdLocalStorageKey, event.id);
    this.store.dispatch(SucursalesActions.init({ restauranteId: event.id }));
  }

  asignarUsuario(nombre: string, id: string) {
    if (this.isBranchAdmin()) {
      return;
    }

    this.store.dispatch(AsignarUsuarioActions.changeModeUse({ mode: 'sucursal' }));
    localStorage.setItem(sucursalIdLocalStorageKey, id);
    localStorage.setItem(sucursalNombreLocalStorageKey, nombre);
    this.router.navigate(['/sucursales/asignar-usuario']);
  }
}

export const sucursalIdLocalStorageKey = 'idSucursal';
export const sucursalNombreLocalStorageKey = 'nombreSucursal';
