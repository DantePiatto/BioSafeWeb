import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { AuthFacade } from '../../application/auth.facade';
import { Register } from './register';

describe('RegisterComponent', () => {
  let fixture: ComponentFixture<Register>;
  let component: Register;
  let facade: jasmine.SpyObj<AuthFacade>;
  let router: Router;

  beforeEach(async () => {
    facade = jasmine.createSpyObj<AuthFacade>('AuthFacade', ['register']);
    facade.register.and.returnValue(of({ message: 'ok', status: 200 } as any));

    await TestBed.configureTestingModule({
      imports: [Register, RouterTestingModule],
      providers: [
        provideMockStore(),
        { provide: AuthFacade, useValue: facade },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should mark form touched when invalid on submit', () => {
    component.form.reset();
    component.register();

    expect(component.form.touched).toBeTrue();
    expect(facade.register).not.toHaveBeenCalled();
  });

  it('should call facade register when form valid', () => {
    component.form.setValue({
      nombre: 'Juan',
      apellido: 'Perez',
      email: 'juan@test.com',
      password: '123456',
      confirmPassword: '123456',
    });

    component.register();

    expect(facade.register).toHaveBeenCalled();
  });

  it('should toggle password visibility flags', () => {
    expect(component.showPassword).toBeFalse();
    component.togglePasswordVisibility();
    expect(component.showPassword).toBeTrue();

    expect(component.showConfirmedPassword).toBeFalse();
    component.toggleConfirmPasswordVisibility();
    expect(component.showConfirmedPassword).toBeTrue();
  });
});
