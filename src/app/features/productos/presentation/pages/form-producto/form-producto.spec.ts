import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Estado } from '../../../../core/enums/estado-application';
import { ProductosActions } from '../../../../core/state/productos/producto.action';
import * as ProductoSelector from '../../../../core/state/productos/producto.selectors';
import { FormProducto } from './form-producto';
import { Producto } from '../../domain/producto.model';

const selectors = [
  { selector: ProductoSelector.selectIsSaving, value: false },
  { selector: ProductoSelector.selectIsLoadingForm, value: false },
  { selector: ProductoSelector.selectForm, value: null },
  { selector: ProductoSelector.selectTipoCategoriasProductos, value: { isLoading: false, items: [] } },
];

const REST_KEY = 'idRestaurante';
const PRODUCT_KEY = 'idProducto';

describe('FormProductoComponent', () => {
  let fixture: ComponentFixture<FormProducto>;
  let component: FormProducto;
  let store: MockStore;
  let router: Router;
  let dispatchSpy: jasmine.Spy;

  const routeStub: ActivatedRoute = {
    snapshot: {
      paramMap: convertToParamMap({})
    },
  } as unknown as ActivatedRoute;

const productoMock: Producto = {
  id: 'prod-1',
  restauranteId: 'rest-1',
  categoriaId: '11',
  nombre: 'Pizza',
  descripcion: 'Deliciosa',
  precio: 20,
  activo: true,
  imagenUrl: 'http://image.test/pizza.png',
  restaurante: null,
  categoria: {
    id: '11',
    descripcion: '',
    nombre: 'Cat 1',
    orden: 1,
    imagenUrl: '',
    logoUrl: '',
    activo: true
    
  },
};

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormProducto, RouterTestingModule],
      providers: [
        { provide: ActivatedRoute, useValue: routeStub },
        provideMockStore({ selectors }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FormProducto);
    component = fixture.componentInstance;
    store = TestBed.inject(MockStore);
    router = TestBed.inject(Router);
    dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    spyOn(router, 'navigate').and.resolveTo(true);
  });

  afterEach(() => {
    localStorage.clear();
    store.resetSelectors();
  });

  function createComponent() {
    store.refreshState();
    fixture.detectChanges();
  }

  it('should initialize in register mode and load categories', () => {
    localStorage.setItem(REST_KEY, 'rest-1');
    routeStub.snapshot = { paramMap: convertToParamMap({}) } as any;

    createComponent();

    expect(dispatchSpy).toHaveBeenCalledWith(ProductosActions.getTipoCategoriasProductos());
    expect(component.applicationMode).toBe(Estado.register);
  });

  it('should dispatch create with form data in register mode', () => {
    localStorage.setItem(REST_KEY, 'rest-1');
    routeStub.snapshot = { paramMap: convertToParamMap({}) } as any;
    createComponent();

    const appendSpy = spyOn(FormData.prototype, 'append').and.callThrough();
    component.form.setValue({
      categoriaId: '11',
      nombre: 'Pizza',
      descripcion: 'Deliciosa',
      precio: 30,
      activo: true,
    });

    dispatchSpy.calls.reset();
    component.guardar();

    const appendArgs = appendSpy.calls.allArgs();
    expect(
      appendArgs.some(([key, value]) => key === 'restauranteId'
        && (value as string | Blob | null) === 'rest-1')
    ).toBeTrue();

    const createAction = dispatchSpy.calls.mostRecent().args[0] as ReturnType<typeof ProductosActions.create>;
    expect(createAction.type).toBe(ProductosActions.create.type);
    expect(createAction.formData).toEqual(jasmine.any(FormData));
  });

  it('should dispatch update when editing existing product', () => {
    localStorage.setItem(REST_KEY, 'rest-1');
    localStorage.setItem(PRODUCT_KEY, 'prod-1');
    store.overrideSelector(ProductoSelector.selectForm, productoMock);
    routeStub.snapshot = { paramMap: convertToParamMap({ mode: Estado.edit }) } as any;

    createComponent();
    store.refreshState();
    fixture.detectChanges();

    dispatchSpy.calls.reset();
    const appendSpy = spyOn(FormData.prototype, 'append').and.callThrough();
    component.form.patchValue({
      categoriaId: '11',
      nombre: 'Pizza Especial',
      descripcion: 'Deliciosa',
      precio: 40,
      activo: true,
    });

    component.guardar();

    const updateArgs = appendSpy.calls.allArgs();
    expect(
      updateArgs.some(([key, value]) => key === 'id'
        && (value as string | Blob | null) === 'prod-1')
    ).toBeTrue();

    const updateAction = dispatchSpy.calls.mostRecent().args[0] as ReturnType<typeof ProductosActions.update>;
    expect(updateAction.type).toBe(ProductosActions.update.type);
    expect(updateAction.formData).toEqual(jasmine.any(FormData));
  });

  it('should disable form in view mode', () => {
    localStorage.setItem(REST_KEY, 'rest-1');
    localStorage.setItem(PRODUCT_KEY, 'prod-1');
    store.overrideSelector(ProductoSelector.selectForm, productoMock);
    routeStub.snapshot = { paramMap: convertToParamMap({ mode: Estado.view }) } as any;

    createComponent();
    store.refreshState();
    fixture.detectChanges();

    expect(component.form.disabled).toBeTrue();
  });

  it('should call router on cancel when restaurante id missing', () => {
    routeStub.snapshot = { paramMap: convertToParamMap({}) } as any;
    createComponent();

    component.cancelar();
    expect(router.navigate).toHaveBeenCalledWith(['/negocios']);
  });

  it('should toggle photo preview on file change and removal', () => {
    localStorage.setItem(REST_KEY, 'rest-1');
    createComponent();

    const file = new File(['image'], 'photo.png', { type: 'image/png' });
    const event = {
      target: {
        files: [file],
        value: 'dummy'
      }
    } as unknown as Event;

    component.onFileChange(event);
    expect(component.fotoFile).toEqual(file);
    expect(component.isNewFoto).toBeTrue();

    component.quitarFoto();
    expect(component.fotoFile).toBeNull();
    expect(component.fotoPreview).toBeNull();
    expect(component.isNewFoto).toBeFalse();
  });
});
