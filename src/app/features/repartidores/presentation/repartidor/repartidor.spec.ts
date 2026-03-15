import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { RepartidoresActions } from '../../../../core/state/repartidores/repartidores.action';
import * as RepartidorSelector from '../../../../core/state/repartidores/repartidores.selectors';
import { Estado } from '../../../../core/enums/estado-application';
import { RepartidorComponent, repartidorIdLocalStorageKey } from './repartidor';

describe('RepartidorComponent', () => {
  let component: RepartidorComponent;
  let fixture: ComponentFixture<RepartidorComponent>;
  let store: MockStore;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RepartidorComponent, RouterTestingModule],
      providers: [
        provideMockStore({
          selectors: [
            { selector: RepartidorSelector.selectRows, value: [] },
            { selector: RepartidorSelector.selectTotal, value: 0 },
            { selector: RepartidorSelector.selectLoading, value: false },
            { selector: RepartidorSelector.selectPage, value: 1 },
            { selector: RepartidorSelector.selectPageSize, value: 10 },
            { selector: RepartidorSelector.selectSort, value: '' },
            { selector: RepartidorSelector.selectDir, value: 'asc' },
            { selector: RepartidorSelector.selectHeaders, value: [] },
          ],
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    router = TestBed.inject(Router);
    spyOn(store, 'dispatch').and.callThrough();
    spyOn(router, 'navigate').and.resolveTo(true);

    fixture = TestBed.createComponent(RepartidorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should dispatch init on init', () => {
    expect(store.dispatch).toHaveBeenCalledWith(RepartidoresActions.init());
  });

  it('should dispatch search, sort, page and page size actions', () => {
    component.onSearch('juan');
    expect(store.dispatch).toHaveBeenCalledWith(RepartidoresActions.changeSearch({ search: 'juan' }));

    component.onSort('nombres', 'desc');
    expect(store.dispatch).toHaveBeenCalledWith(RepartidoresActions.changeSort({ sort: 'nombres', dir: 'desc' }));

    component.onPage(2);
    expect(store.dispatch).toHaveBeenCalledWith(RepartidoresActions.changePage({ page: 2 }));

    component.onPageSize(25);
    expect(store.dispatch).toHaveBeenCalledWith(RepartidoresActions.changePageSize({ pageSize: 25 }));
  });

  it('should handle navigation helpers and local storage', () => {
    component.agregarRepartidor();
    expect(localStorage.getItem(repartidorIdLocalStorageKey)).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/repartidores', Estado.register]);

    component.editar('123');
    expect(localStorage.getItem(repartidorIdLocalStorageKey)).toBe('123');
    expect(router.navigate).toHaveBeenCalledWith(['/repartidores', Estado.edit]);

    component.ver('456');
    expect(localStorage.getItem(repartidorIdLocalStorageKey)).toBe('456');
    expect(router.navigate).toHaveBeenCalledWith(['/repartidores', Estado.view]);
  });

  it('should manage delete confirmation flow', () => {
    component.showEliminar('789', 'Juan Perez');
    expect(component.showAlerta).toBeTrue();
    expect(component.idEliminar).toBe('789');
    expect(component.mensaje).toContain('Juan Perez');

    component.eliminar();
    expect(store.dispatch).toHaveBeenCalledWith(RepartidoresActions.delete({ id: '789' }));
    expect(component.showAlerta).toBeFalse();

    component.showAlerta = true;
    component.closeAlerta();
    expect(component.showAlerta).toBeFalse();
  });
});
