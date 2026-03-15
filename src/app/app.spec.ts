import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { App } from './app';
import { selectAppLoaded, selectHealthOk, selectIsAuthenticated } from './core/state';

describe('AppComponent', () => {
  let store: MockStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App, RouterTestingModule],
      providers: [
        provideMockStore({
          selectors: [
            { selector: selectAppLoaded, value: false },
            { selector: selectHealthOk, value: false },
            { selector: selectIsAuthenticated, value: false },
          ],
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should show splash screen while app is not loaded', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.animate-spin')).toBeTruthy();
    expect(compiled.querySelector('router-outlet')).toBeNull();
  });

  it('should render router outlet once app is loaded', () => {
    store.overrideSelector(selectAppLoaded, true);
    store.overrideSelector(selectHealthOk, true);
    store.overrideSelector(selectIsAuthenticated, true);

    const fixture = TestBed.createComponent(App);
    store.refreshState();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.animate-spin')).toBeNull();
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
  });
});
