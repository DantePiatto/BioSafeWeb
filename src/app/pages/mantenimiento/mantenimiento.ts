import { Component, inject, signal } from '@angular/core';
import * as Health from '@core/state/health/health.actions';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { interval, Subject, takeUntil } from 'rxjs';
import { selectHealthOk } from '@core/state';
import { TokenStorageService } from '@core/../features/auth';
@Component({
  selector: 'app-maintenance',
  imports: [],
  templateUrl: './mantenimiento.html',
  styleUrl: './mantenimiento.scss'
})
export class Maintenance {
  private store = inject(Store);
  private router = inject(Router);
  private tokenStorage = inject(TokenStorageService);
  private destroy$ = new Subject<void>();

  // info$ = this.store.select(selectHealthInfo);
  ok$ = this.store.select(selectHealthOk);

  polling = signal(true); // puedes activar/desactivar

  ngOnInit(): void {
    // primera verificación
    this.store.dispatch(Health.checkBackendHealth());

    // si vuelve OK, salimos
    this.ok$
      .pipe(
        takeUntil(this.destroy$),
      )
      .subscribe(() => {
        // const token = this.tokenStorage.getToken();
        // queueMicrotask(() => {
        //   if (token) this.store.dispatch(AuthActions.restoreSession({ token }));
        // });
        // evita NG0100: ejecuta después del ciclo actual
        // queueMicrotask(() =>);
        // Alternativa: setTimeout(() => this.router.navigateByUrl('/dashboard'), 0);
         this.router.navigateByUrl('/maintenance')
        //  this.destroy$.complete();
      });

    // polling cada 10s
    interval(10_000).pipe(takeUntil(this.destroy$)).subscribe(() => {
      if (this.polling()) this.store.dispatch(Health.checkBackendHealth());
    });
  }

  retry() {
    this.store.dispatch(Health.checkBackendHealth());
  }

  togglePolling() {
    this.polling.set(!this.polling());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
