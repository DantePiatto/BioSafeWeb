import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModificadoresProducto } from './modificadores-producto';

describe('ModificadoresProducto', () => {
  let component: ModificadoresProducto;
  let fixture: ComponentFixture<ModificadoresProducto>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModificadoresProducto]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModificadoresProducto);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
