import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { NegociosActions } from '../../../../core/state/negocios/negocios.action';
import * as RestaurantSelector from '../../../../core/state/negocios/negocios.selectors';
import { Estado } from '../../../../core/enums/estado-application';
import { NegocioComponent, restauranteIdLocalStorageKey, restauranteNombreLocalStorageKey } from './negocio';

describe('NegocioComponent', () => {
  let component: NegocioComponent;
  let fixture: ComponentFixture<NegocioComponent>;
  let store: MockStore;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NegocioComponent, RouterTestingModule],
      providers: [
        provideMockStore({
          selectors: [
            { selector: RestaurantSelector.selectRows, value: [] },
            { selector: RestaurantSelector.selectTotal, value: 0 },
            { selector: RestaurantSelector.selectLoading, value: false },
            { selector: RestaurantSelector.selectPage, value: 1 },
            { selector: RestaurantSelector.selectPageSize, value: 10 },
            { selector: RestaurantSelector.selectSort, value: '' },
            { selector: RestaurantSelector.selectDir, value: 'asc' },
            { selector: RestaurantSelector.selectHeaders, value: [] },
          ],
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    router = TestBed.inject(Router);
    spyOn(store, 'dispatch').and.callThrough();
    spyOn(router, 'navigate').and.resolveTo(true);

    localStorage.setItem(restauranteIdLocalStorageKey, 'to-clear');
    localStorage.setItem(restauranteNombreLocalStorageKey, 'to-clear');

    fixture = TestBed.createComponent(NegocioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should dispatch init on init and clear local storage', () => {
    expect(store.dispatch).toHaveBeenCalledWith(NegociosActions.init());
    expect(localStorage.getItem(restauranteIdLocalStorageKey)).toBeNull();
    expect(localStorage.getItem(restauranteNombreLocalStorageKey)).toBeNull();
  });

  it('should dispatch search and sort actions', () => {
    component.onSearch('pizza');
    expect(store.dispatch).toHaveBeenCalledWith(NegociosActions.changeSearch({ search: 'pizza' }));

    component.onSort('nombre', 'desc');
    expect(store.dispatch).toHaveBeenCalledWith(NegociosActions.changeSort({ sort: 'nombre', dir: 'desc' }));
  });

  it('should dispatch pagination actions', () => {
    component.onPage(3);
    expect(store.dispatch).toHaveBeenCalledWith(NegociosActions.changePage({ page: 3 }));

    component.onPageSize(25);
    expect(store.dispatch).toHaveBeenCalledWith(NegociosActions.changePageSize({ pageSize: 25 }));
  });

  it('should navigate when agregar/editar/ver/verProductos is invoked', () => {
    component.agregarRestaurante();
    expect(router.navigate).toHaveBeenCalledWith(['/negocios', Estado.register]);
    expect(localStorage.getItem(restauranteIdLocalStorageKey)).toBeNull();

    component.editar('123');
    expect(localStorage.getItem(restauranteIdLocalStorageKey)).toBe('123');
    expect(router.navigate).toHaveBeenCalledWith(['/negocios', Estado.edit]);

    component.ver('456');
    expect(localStorage.getItem(restauranteIdLocalStorageKey)).toBe('456');
    expect(router.navigate).toHaveBeenCalledWith(['/negocios', Estado.view]);

    component.verProductos('789', 'Demo');
    expect(localStorage.getItem(restauranteIdLocalStorageKey)).toBe('789');
    expect(localStorage.getItem(restauranteNombreLocalStorageKey)).toBe('Demo');
    expect(router.navigate).toHaveBeenCalledWith(['/negocios/productos']);
  });
});
