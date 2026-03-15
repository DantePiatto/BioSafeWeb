import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Estado } from '../../../../core/enums/estado-application';
import { RepartidoresActions } from '../../../../core/state/repartidores/repartidores.action';
import * as RepartidorSelector from '../../../../core/state/repartidores/repartidores.selectors';
import { repartidorIdLocalStorageKey } from '../repartidor/repartidor';
import { FormRepartidor } from './form-repartidor';
import { UsuarioRepartidor } from '../../domain/repartidor.model';

describe('FormRepartidor', () => {
  let fixture: ComponentFixture<FormRepartidor>;
  let component: FormRepartidor;
  let store: MockStore;
  let router: Router;
  let dispatchSpy: jasmine.Spy;

  const activatedRouteStub: ActivatedRoute = {
    snapshot: {
      paramMap: convertToParamMap({})
    }
  } as unknown as ActivatedRoute;

  const usuarioMock: UsuarioRepartidor = {
    ids: '1',
    nombres: 'Juan',
    apellidos: 'Perez',
    dni: '12345678',
    celular: '987654321',
    sexo: '121',
    correo: 'juan@test.com',
    repartidor: {
      id: 'rep-1',
      vehiculoId: '41',
      placa: 'ABC1234',
      activo: true,
      vehiculo: {
        id: '41',
        nombre: 'Moto',
        abreviatura: null,
        descripcion: null,
        dependencia: 0,
        nivel: '1',
        valor: '1',
      },
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormRepartidor, RouterTestingModule],
      providers: [
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        provideMockStore({
          selectors: [
            { selector: RepartidorSelector.selectIsSaving, value: false },
            { selector: RepartidorSelector.selectIsLoadingForm, value: false },
            { selector: RepartidorSelector.selectForm, value: null },
            { selector: RepartidorSelector.selectTipoVehiculos, value: { isLoading: false, items: [] } },
            { selector: RepartidorSelector.selectTipoSexo, value: { isLoading: false, items: [] } },
          ],
        }),
      ],
    }).compileComponents();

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
    fixture = TestBed.createComponent(FormRepartidor);
    component = fixture.componentInstance;
    store.refreshState();
    fixture.detectChanges();
  }

  it('should initialize in register mode by default', () => {
    activatedRouteStub.snapshot = { paramMap: convertToParamMap({}) } as any;
    createComponent();

    expect(dispatchSpy.calls.count()).toBeGreaterThan(0);

    expect(store.dispatch).toHaveBeenCalledWith(RepartidoresActions.getTipoVehiculos());
    expect(store.dispatch).toHaveBeenCalledWith(RepartidoresActions.getTipoSexo());
    expect(store.dispatch).toHaveBeenCalledWith(RepartidoresActions.clearForm());
    expect(component.applicationMode).toBe(Estado.register);
  });

  it('should dispatch create action when guardar in register mode', () => {
    activatedRouteStub.snapshot = { paramMap: convertToParamMap({}) } as any;
    createComponent();
    dispatchSpy.calls.reset();

    component.form.setValue({
      dni: '12345678',
      nombre: 'Juan',
      apellido: 'Perez',
      celular: '987654321',
      sexo: '121',
      correo: 'juan@test.com',
      password: '123456',
      vehiculoId: 41,
      placa: 'ABC1234',
    });

    component.guardar();

    expect(store.dispatch).toHaveBeenCalledWith(RepartidoresActions.create({
      payload: {
        dni: '12345678',
        nombre: 'Juan',
        apellido: 'Perez',
        celular: '987654321',
        sexoId: '121',
        correo: 'juan@test.com',
        password: '123456',
        vehiculoId: 41,
        placa: 'ABC1234',
      }
    }));
  });

  it('should switch to edit mode and dispatch update', () => {
    activatedRouteStub.snapshot = { paramMap: convertToParamMap({ mode: 'edit' }) } as any;
    localStorage.setItem(repartidorIdLocalStorageKey, 'rep-1');
    store.overrideSelector(RepartidorSelector.selectForm, usuarioMock);

    createComponent();
    store.refreshState();
    fixture.detectChanges();
    dispatchSpy.calls.reset();

    component.form.patchValue({
      dni: '12345678',
      nombre: 'Juan',
      apellido: 'Perez',
      celular: '987654321',
      correo: 'juan@test.com',
      vehiculoId: 41,
      placa: 'ABC1234',
    });

    component.guardar();

    expect(component.applicationMode).toBe(Estado.edit);
    expect(store.dispatch).toHaveBeenCalledWith(RepartidoresActions.update({
      payload: {
        id: 'rep-1',
        dni: '12345678',
        nombre: 'Juan',
        apellido: 'Perez',
        celular: '987654321',
        correo: 'juan@test.com',
        vehiculoId: 41,
        placa: 'ABC1234',
      }
    }));
  });

  it('should disable form in view mode', () => {
    activatedRouteStub.snapshot = { paramMap: convertToParamMap({ mode: 'view' }) } as any;
    localStorage.setItem(repartidorIdLocalStorageKey, 'rep-1');
    store.overrideSelector(RepartidorSelector.selectForm, usuarioMock);

    createComponent();
    store.refreshState();
    fixture.detectChanges();

    expect(component.applicationMode).toBe(Estado.view);
    expect(component.form.disabled).toBeTrue();
  });

  it('should toggle password visibility and cancel navigation', () => {
    activatedRouteStub.snapshot = { paramMap: convertToParamMap({}) } as any;
    createComponent();

    expect(component.showPassword).toBeFalse();
    component.togglePasswordVisibility();
    expect(component.showPassword).toBeTrue();

    component.cancelar();
    expect(router.navigate).toHaveBeenCalledWith(['/repartidores']);
  });
});
