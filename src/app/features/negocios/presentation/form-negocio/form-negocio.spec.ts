import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Estado } from '../../../../core/enums/estado-application';
import { NegociosActions } from '../../../../core/state/negocios/negocios.action';
import * as RestaurantSelector from '../../../../core/state/negocios/negocios.selectors';
import { FormNegocio } from './form-negocio';

describe('FormNegocio', () => {
  let component: FormNegocio;
  let fixture: ComponentFixture<FormNegocio>;
  let store: MockStore;

  const activatedRouteStub = {
    snapshot: {
      paramMap: convertToParamMap({}),
    },
  } as ActivatedRoute;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormNegocio, RouterTestingModule],
      providers: [
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        provideMockStore({
          selectors: [
            { selector: RestaurantSelector.selectIsSaving, value: false },
            { selector: RestaurantSelector.selectIsLoadingForm, value: false },
            { selector: RestaurantSelector.selectForm, value: null },
            { selector: RestaurantSelector.selectTipoNegocio, value: { isLoading: false, items: [] } },
          ],
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    spyOn(store, 'dispatch').and.callThrough();

    fixture = TestBed.createComponent(FormNegocio);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should dispatch actions to load supporting data on init', () => {
    expect(store.dispatch).toHaveBeenCalledWith(NegociosActions.getTipoNegocio());
    expect(store.dispatch).toHaveBeenCalledWith(NegociosActions.clearForm());
    expect(component.applicationMode).toBe(Estado.register);
  });

  it('should build horarios form array with seven items', () => {
    expect(component.horarios.length).toBe(7);
    component.horarios.controls.forEach((ctrl, index) => {
      expect(ctrl.get('diaSemana')?.value).toBe(index);
      expect(ctrl.get('horarioRangos')).toBeTruthy();
    });
  });

  it('should normalize hours when creating a new range', () => {
    const grupo = component.nuevoRango('3:00 p. m.', '10:15 p. m.');

    expect(grupo.get('horaInicio')?.value).toBe('15:00');
    expect(grupo.get('horaFin')?.value).toBe('22:15');
  });
});
