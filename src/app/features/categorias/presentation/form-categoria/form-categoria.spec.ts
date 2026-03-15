import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CategoriasActions } from '../../../../core/state/categorias/categoria.action';
import * as CategoriaSelector from '../../../../core/state/categorias/categoria.selectors';
import { FormCategoria } from './form-categoria';

const selectors = [
  { selector: CategoriaSelector.selectIsSaving, value: false },
  { selector: CategoriaSelector.selectIsLoadingForm, value: false },
  { selector: CategoriaSelector.selectForm, value: null },
];

describe('FormCategoria', () => {
  let component: FormCategoria;
  let fixture: ComponentFixture<FormCategoria>;
  let router: Router;

  const routeStub = {
    snapshot: { paramMap: convertToParamMap({}) }
  } as ActivatedRoute;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormCategoria, RouterTestingModule],
      providers: [
        { provide: ActivatedRoute, useValue: routeStub },
        provideMockStore({ selectors })
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);

    fixture = TestBed.createComponent(FormCategoria);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
