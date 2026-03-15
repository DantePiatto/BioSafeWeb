import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as AuthActions from './auth.actions';
import { catchError, exhaustMap, map, of, switchMap, tap } from 'rxjs';
import { Router } from '@angular/router';
import { AuthFacade } from '../../../features/auth';

@Injectable()
export class AuthEffects {
    private authFacade= inject(AuthFacade);
    private actions$= inject(Actions);
    private router= inject(Router);

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.authLogin),
      switchMap(({ credentials }) =>
        this.authFacade.login(credentials).pipe(
          map(({ usuario, token }) =>
            AuthActions.authLoginSuccess({ user: usuario, token, roleId: usuario.rolId })
          ),
          catchError(({error}) =>
            of(AuthActions.authLoginFailure({ error: error.message || 'Error al iniciar sesión' }))
          )
        )
      )
    )
  );

  // Redirigir al home si login fue exitoso
  loginSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.authLoginSuccess),
        tap(({ user }) => {
          if (user.isDefaultPassword) {
            this.router.navigateByUrl('/change-password');
            return;
          }
          
          const returnUrl = sessionStorage.getItem('returnUrl');
          if (returnUrl) {
            sessionStorage.removeItem('returnUrl');
          }
          this.router.navigateByUrl(returnUrl || '/dashboard');
        })
      ),
    { dispatch: false }
  );

  // Logout opcional con redirección
  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.authLogout),
      tap(() => this.authFacade.logout()),
      map(() => AuthActions.restoreFailure()),
      tap(() => this.router.navigateByUrl('/auth'))
    )
  );

  restore$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.restoreSession),
      exhaustMap(() =>
        this.authFacade.checkStatus().pipe(                 // GET /auth/me o /auth/check
          map(({usuario, token}) => AuthActions.restoreSuccess({ user: usuario, token, roleId: usuario.rolId })),
          catchError(() => of(AuthActions.restoreFailure()))
        )
      )
    )
  );

  restoreFailureClear$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.restoreFailure),
        tap(() => this.authFacade.logout())
      ),
    { dispatch: false }
  );
}
