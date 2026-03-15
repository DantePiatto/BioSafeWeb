import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { RouterTestingModule } from '@angular/router/testing';
import * as CategoriaSelector from '../../../../core/state/categorias/categoria.selectors';
import { CategoriaComponent } from './categoria';

describe('CategoriaComponent', () => {
  let component: CategoriaComponent;
  let fixture: ComponentFixture<CategoriaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoriaComponent, RouterTestingModule],
      providers: [
        provideMockStore({
          selectors: [
            { selector: CategoriaSelector.selectRows, value: [] },
            { selector: CategoriaSelector.selectTotal, value: 0 },
            { selector: CategoriaSelector.selectLoading, value: false },
            { selector: CategoriaSelector.selectPage, value: 1 },
            { selector: CategoriaSelector.selectPageSize, value: 10 },
            { selector: CategoriaSelector.selectSort, value: '' },
            { selector: CategoriaSelector.selectDir, value: 'asc' },
            { selector: CategoriaSelector.selectHeaders, value: [] },
          ]
        })
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CategoriaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
