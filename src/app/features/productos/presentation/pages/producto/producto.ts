import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Component, inject } from '@angular/core';
import { Table } from '@shared/components/table/table';
import { combineLatest } from 'rxjs';
import { Store } from '@ngrx/store';
import * as ProductoSelector from '../../../state/producto.selectors';
import { ProductosActions } from '../../../state/producto.action';
import { Router } from '@angular/router';
import { Estado } from '@core/enums/estado-application';
import { negocioIdLocalStorageKey } from '../../../../negocios/presentation/negocio/negocio';
import { Alerta } from '@shared/components/alerta/alerta';
import { NegocioSelectorComponent } from '@shared/components/negocio-selector/negocio-selector';

@Component({
  selector: 'app-producto',
  imports: [CommonModule, FormsModule, Alerta, Table, NegocioSelectorComponent],
  templateUrl: './producto.html',
  styleUrl: './producto.scss'
})
export class ProductoComponent {

  private store = inject(Store);
  private router = inject(Router);
  public selectedRestauranteId: string = '';
  selectorResetTrigger = 0;

  Estado = Estado;
  showAlerta = false;
  mensaje = '';
  idEliminar = '';

  vm$ = combineLatest({
    rows: this.store.select(ProductoSelector.selectRows),
    total: this.store.select(ProductoSelector.selectTotal),
    loading: this.store.select(ProductoSelector.selectLoading),
    page: this.store.select(ProductoSelector.selectPage),
    pageSize: this.store.select(ProductoSelector.selectPageSize),
    sort: this.store.select(ProductoSelector.selectSort),
    dir: this.store.select(ProductoSelector.selectDir),
    headers: this.store.select(ProductoSelector.selectHeaders),
  });

  ngOnInit() {
    this.selectorResetTrigger++;
    this.store.dispatch(ProductosActions.init({ restauranteId: '' }));
  }

  onSearch(search: string) { this.store.dispatch(ProductosActions.changeSearch({ search })); }
  onSort(sort: string, dir: 'asc' | 'desc') { this.store.dispatch(ProductosActions.changeSort({ sort, dir })); }
  onPage(page: number) { this.store.dispatch(ProductosActions.changePage({ page })); }
  onPageSize(pageSize: number) { this.store.dispatch(ProductosActions.changePageSize({ pageSize })); }

  onNegocioSelected(event: { id: string; nombre: string }): void {
    this.selectedRestauranteId = event.id;
    localStorage.setItem(negocioIdLocalStorageKey, event.id);
    this.store.dispatch(ProductosActions.init({ restauranteId: event.id }));
  }

  agregarProducto() {
    if (!this.selectedRestauranteId) {
      alert('Seleccione un restaurante para registrar un producto.');
      return;
    }
    localStorage.removeItem(productoIdLocalStorageKey);
    localStorage.setItem(negocioIdLocalStorageKey, this.selectedRestauranteId);
    this.router.navigate(['/productos', Estado.register]);
  }

  editar(id: string, idNegocio: string) {
    localStorage.setItem(productoIdLocalStorageKey, id);
    localStorage.setItem(negocioIdLocalStorageKey, idNegocio);
    this.router.navigate(['/productos', Estado.edit]);
  }

  modificadores(idProducto: string, idNegocio: string) {
    localStorage.setItem(productoIdLocalStorageKey, idProducto);
    localStorage.setItem(negocioIdLocalStorageKey, idNegocio);
    this.router.navigate(['/productos', idProducto, 'modificadores']);
  }

  ver(id: string) {
    localStorage.setItem(productoIdLocalStorageKey, id);
    this.router.navigate(['/productos', Estado.view]);
  }

  verProductos(id: string) {
    localStorage.setItem(productoIdLocalStorageKey, id);
    this.router.navigate(['/productos']);
  }

  showEliminar(id: string, nombreCompleto: string) {
    this.showAlerta = true;
    this.mensaje = "Esta seguro que desea eliminar el producto: " + nombreCompleto + " ?";
    this.idEliminar = id;    
  }

  eliminar() {
    this.store.dispatch(ProductosActions.delete({ id: this.idEliminar }));
    this.showAlerta = false; 
  }

  closeAlerta() {
    this.showAlerta = false;
  }
}

export const productoIdLocalStorageKey = 'idProducto';
