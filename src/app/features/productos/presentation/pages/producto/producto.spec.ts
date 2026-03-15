import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ProductosActions } from '../../../../core/state/productos/producto.action';
import * as ProductoSelector from '../../../../core/state/productos/producto.selectors';
import { Estado } from '../../../../core/enums/estado-application';
import { ProductoComponent, productoIdLocalStorageKey } from './producto';
import { restauranteIdLocalStorageKey, restauranteNombreLocalStorageKey } from '../../../negocios/presentation/negocio/negocio';

const rowsSelector = ProductoSelector.selectRows;
const totalSelector = ProductoSelector.selectTotal;
const loadingSelector = ProductoSelector.selectLoading;
const pageSelector = ProductoSelector.selectPage;
const pageSizeSelector = ProductoSelector.selectPageSize;
const sortSelector = ProductoSelector.selectSort;
const dirSelector = ProductoSelector.selectDir;
const headersSelector = ProductoSelector.selectHeaders;

describe('ProductoComponent', () => {
  let fixture: ComponentFixture<ProductoComponent>;
  let component: ProductoComponent;
  let store: MockStore;
  let router: Router;
  let dispatchSpy: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductoComponent, RouterTestingModule],
      providers: [
        provideMockStore({
          selectors: [
            { selector: rowsSelector, value: [] },
            { selector: totalSelector, value: 0 },
            { selector: loadingSelector, value: false },
            { selector: pageSelector, value: 1 },
            { selector: pageSizeSelector, value: 10 },
            { selector: sortSelector, value: '' },
            { selector: dirSelector, value: 'asc' },
            { selector: headersSelector, value: [] },
          ],
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductoComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(MockStore);
    router = TestBed.inject(Router);
    dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    spyOn(router, 'navigate').and.resolveTo(true);
  });

  afterEach(() => {
    localStorage.clear();
  });

  function createComponent() {
    fixture.detectChanges();
  }

  it('should redirect to negocios if restaurante info missing', () => {
    createComponent();

    expect(router.navigate).toHaveBeenCalledWith(['/negocios']);
    expect(dispatchSpy).not.toHaveBeenCalled();
  });

  it('should initialize with restaurante info and dispatch init', () => {
    localStorage.setItem(restauranteIdLocalStorageKey, 'rest-1');
    localStorage.setItem(restauranteNombreLocalStorageKey, 'Demo');

    createComponent();

    // expect(component.nombre).toBe('Demo');
    expect(dispatchSpy).toHaveBeenCalledWith(ProductosActions.init({ restauranteId: 'rest-1' }));
  });

  it('should dispatch search, sort, page and page size actions', () => {
    localStorage.setItem(restauranteIdLocalStorageKey, 'rest-1');
    localStorage.setItem(restauranteNombreLocalStorageKey, 'Demo');
    createComponent();
    dispatchSpy.calls.reset();

    component.onSearch('pizza');
    expect(dispatchSpy).toHaveBeenCalledWith(ProductosActions.changeSearch({ search: 'pizza' }));

    component.onSort('nombre', 'desc');
    expect(dispatchSpy).toHaveBeenCalledWith(ProductosActions.changeSort({ sort: 'nombre', dir: 'desc' }));

    component.onPage(2);
    expect(dispatchSpy).toHaveBeenCalledWith(ProductosActions.changePage({ page: 2 }));

    component.onPageSize(20);
    expect(dispatchSpy).toHaveBeenCalledWith(ProductosActions.changePageSize({ pageSize: 20 }));
  });

  it('should navigate and set localStorage on agregar/editar/ver', () => {
    localStorage.setItem(restauranteIdLocalStorageKey, 'rest-1');
    localStorage.setItem(restauranteNombreLocalStorageKey, 'Demo');
    createComponent();

    component.agregarProducto();
    expect(localStorage.getItem(productoIdLocalStorageKey)).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/negocios/productos', Estado.register]);

    component.editar('123');
    expect(localStorage.getItem(productoIdLocalStorageKey)).toBe('123');
    expect(router.navigate).toHaveBeenCalledWith(['/negocios/productos', Estado.edit]);

    component.ver('456');
    expect(localStorage.getItem(productoIdLocalStorageKey)).toBe('456');
    expect(router.navigate).toHaveBeenCalledWith(['/negocios/productos', Estado.view]);
  });

  it('should clear restaurante info when volver', () => {
    localStorage.setItem(restauranteIdLocalStorageKey, 'rest-1');
    localStorage.setItem(restauranteNombreLocalStorageKey, 'Demo');
    createComponent();

    // component.volver();
    expect(localStorage.getItem(restauranteIdLocalStorageKey)).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/negocios']);
  });

  it('should manage delete confirmation flow', () => {
    localStorage.setItem(restauranteIdLocalStorageKey, 'rest-1');
    localStorage.setItem(restauranteNombreLocalStorageKey, 'Demo');
    createComponent();
    dispatchSpy.calls.reset();

    component.showEliminar('prod-1', 'Pizza');
    expect(component.showAlerta).toBeTrue();
    expect(component.idEliminar).toBe('prod-1');

    component.eliminar();
    expect(dispatchSpy).toHaveBeenCalledWith(ProductosActions.delete({ id: 'prod-1' }));
    expect(component.showAlerta).toBeFalse();

    component.showAlerta = true;
    component.closeAlerta();
    expect(component.showAlerta).toBeFalse();
  });
});
