import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGrupo } from './form-grupo';

describe('FormGrupo', () => {
  let component: FormGrupo;
  let fixture: ComponentFixture<FormGrupo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormGrupo]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FormGrupo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
