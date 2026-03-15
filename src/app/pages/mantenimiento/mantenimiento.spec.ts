import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Maintenance } from './mantenimiento';
import * as Health from '@core/state/health/health.actions';
import { selectHealthOk } from '@core/state';

describe('MaintenanceComponent', () => {
  let fixture: ComponentFixture<Maintenance>;
  let component: Maintenance;
  let store: MockStore;
  let router: Router;
  let dispatchSpy: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Maintenance, RouterTestingModule],
      providers: [
        provideMockStore({
          selectors: [
            { selector: selectHealthOk, value: false },
          ],
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    router = TestBed.inject(Router);
    dispatchSpy = spyOn(store, 'dispatch');
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
  });

  afterEach(() => {
    if (component) {
      component.ngOnDestroy();
    }
    store.resetSelectors();
  });

  function createComponent() {
    fixture = TestBed.createComponent(Maintenance);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should dispatch health check on init', () => {
    createComponent();

    expect(dispatchSpy).toHaveBeenCalledWith(Health.checkBackendHealth());
  });

  it('should navigate when health becomes ok', () => {
    const navigateSpy = router.navigateByUrl as jasmine.Spy;
    createComponent();
    navigateSpy.calls.reset();

    store.overrideSelector(selectHealthOk, true);
    store.refreshState();

    expect(navigateSpy).toHaveBeenCalledWith('/maintenance');
  });

  it('should poll and stop when polling is disabled', fakeAsync(() => {
    createComponent();
    dispatchSpy.calls.reset();

    tick(10_000);
    expect(dispatchSpy).toHaveBeenCalledWith(Health.checkBackendHealth());

    component.togglePolling(); // disable polling
    dispatchSpy.calls.reset();

    tick(10_000);
    expect(dispatchSpy).not.toHaveBeenCalled();
  }));

  it('should trigger retry manually', () => {
    createComponent();
    dispatchSpy.calls.reset();

    component.retry();
    expect(dispatchSpy).toHaveBeenCalledWith(Health.checkBackendHealth());
  });
});
