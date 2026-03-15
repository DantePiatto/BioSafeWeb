import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { selectUser } from '../../../core';
import * as AuthActions from '../../../core/state/auth/auth.actions';
import { TopbarComponent } from './topbar';

describe('TopbarComponent', () => {
  let fixture: ComponentFixture<TopbarComponent>;
  let component: TopbarComponent;
  let store: MockStore;
  let dispatchSpy: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TopbarComponent],
      providers: [
        provideMockStore({
          selectors: [
            { selector: selectUser, value: { nombres: 'Juan', apellidos: 'Perez', correo: 'juan@test.com' } },
          ],
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TopbarComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(MockStore);
    dispatchSpy = spyOn(store, 'dispatch');
    fixture.detectChanges();
  });

  it('should emit menuClick when sidebar button is pressed', () => {
    spyOn(component.menuClick, 'emit');
    const button = fixture.debugElement.query(By.css('button'));
    button.triggerEventHandler('click');
    expect(component.menuClick.emit).toHaveBeenCalled();
  });

  it('should toggle dropdown on avatar click and close on document click', () => {
    const toggleBtn = fixture.debugElement.query(By.css('button[aria-haspopup="menu"]'));
    toggleBtn.triggerEventHandler('click', new MouseEvent('click'));
    expect(component.isUserMenuOpen).toBeTrue();

    document.dispatchEvent(new Event('click'));
    fixture.detectChanges();
    expect(component.isUserMenuOpen).toBeFalse();
  });

  it('should dispatch logout when clicking logout button', () => {
    component.isUserMenuOpen = true;
    fixture.detectChanges();

    const logoutBtn = fixture.debugElement
      .queryAll(By.css('button'))
      .find(btn => (btn.nativeElement as HTMLButtonElement).textContent?.includes('Cerrar sesión'));

    logoutBtn?.triggerEventHandler('click');

    expect(dispatchSpy).toHaveBeenCalledWith(AuthActions.authLogout());
  });
});
