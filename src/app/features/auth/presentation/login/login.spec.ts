import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { authLogin, selectAuthError, selectIsAuthenticated, selectLoading } from '../../../../core';
import { Login } from './login';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<Login>;
  let component: Login;
  let store: MockStore;
  let dispatchSpy: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideMockStore({
          selectors: [
            { selector: selectLoading, value: false },
            { selector: selectAuthError, value: null },
            { selector: selectIsAuthenticated, value: false },
          ],
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    dispatchSpy = spyOn(store, 'dispatch');

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should mark form as touched and not dispatch when invalid', () => {
    component.form.reset({ email: '', password: '' });
    dispatchSpy.calls.reset();

    component.login();

    expect(dispatchSpy).not.toHaveBeenCalled();
    expect(component.form.touched).toBeTrue();
  });

  it('should dispatch authLogin when form is valid', () => {
    component.form.setValue({ email: 'user@test.com', password: 'secret' });
    dispatchSpy.calls.reset();

    component.login();

    expect(dispatchSpy).toHaveBeenCalledWith(authLogin({
      credentials: {
        correo: 'user@test.com',
        password: 'secret',
      },
    }));
  });

  it('should toggle password visibility', () => {
    expect(component.showPassword).toBeFalse();
    component.togglePasswordVisibility();
    expect(component.showPassword).toBeTrue();
  });
});
