import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Router } from "@angular/router";
import { AdministradoresActions } from './administrador.action';
import { AdministradorFacade } from '../../../features/administradores/application/administrador.facade';
import { catchError, map, of, switchMap, withLatestFrom, tap, debounceTime, distinctUntilChanged } from 'rxjs';
import * as Sel from './administrador.selectors';
import { ToastService } from '@core/services/toast.service';
import { ParametrosService } from '@core/services/parametros.service';

@Injectable()
export class AdministradoresEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private facade = inject(AdministradorFacade);
  private parametroService = inject(ParametrosService);
  private toast = inject(ToastService);
  private router = inject(Router);

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        AdministradoresActions.init,
        AdministradoresActions.refresh,
        AdministradoresActions.changePage,
        AdministradoresActions.changePageSize,
        AdministradoresActions.changeSort
      ),
      map(() => AdministradoresActions.loadRequested())
    )
  );

  search$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.changeSearch),
      debounceTime(400),
      distinctUntilChanged((a, b) => a.search === b.search),
      map(() => AdministradoresActions.loadRequested())
    )
  );

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.loadRequested),
      withLatestFrom(this.store.select(Sel.selectQuery)),
      switchMap(([, q]) =>
        this.facade.getPagination(q.page ?? 1, q.pageSize ?? 10, q.sort, q.dir ?? 'asc', q.search).pipe(
          map(res => AdministradoresActions.loadSucceeded({ data: res.results, total: res.totalItems ?? 0 })),
          catchError(err => of(AdministradoresActions.loadFailed({ error: err?.message ?? 'Error' })))
        )
      )
    )
  );

  register$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.register),
      switchMap(({ payload }) =>
        this.facade.register(payload).pipe(
          map(r => AdministradoresActions.registerSuccess({ message: r.message })),
          catchError(({ error }) => of(AdministradoresActions.registerFailure({ message: error?.message, messages: error?.messages })))
        )
      )
    )
  );

  update$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.update),
      switchMap(({ payload }) =>
        this.facade.update(payload).pipe(
          map(r => AdministradoresActions.updateSuccess({ message: r.message })),
          catchError(({ error }) => of(AdministradoresActions.updateFailure({ message: error?.message, messages: error?.messages })))
        )
      )
    )
  );

  registerSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.registerSuccess),
      tap(({ message }) => this.toast.success(message ?? 'Administrador registrado')),
      tap(() => this.router.navigateByUrl('/usuarios-admin')),
      map(() => AdministradoresActions.loadRequested())
    )
  );

  updateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.updateSuccess),
      tap(({ message }) => this.toast.success(message ?? 'Administrador actualizado')),
      tap(() => this.router.navigateByUrl('/usuarios-admin')),
      map(() => AdministradoresActions.loadRequested())
    )
  );

  registerFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.registerFailure),
      tap(({ message, messages }) => {
        if (messages?.length) messages.forEach(m => this.toast.error(m ?? ''));
        else if (message) this.toast.error(message);
      })
    ), { dispatch: false }
  );

  updateFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.updateFailure),
      tap(({ message, messages }) => {
        if (messages?.length) messages.forEach(m => this.toast.error(m ?? ''));
        else if (message) this.toast.error(message);
      })
    ), { dispatch: false }
  );

  getOne$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.getOne),
      switchMap(({ id }) =>
        this.facade.getById(id).pipe(
          map(entity => AdministradoresActions.getOneSuccess({ entity })),
          catchError(({ error }) => {
            this.toast.error(error?.message ?? 'No se pudo cargar el administrador');
            return of(AdministradoresActions.getOneFailure({ error: error?.message }));
          })
        )
      )
    )
  );

  resetPassword$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.resetPassword),
      switchMap(({ payload }) =>
        this.facade.resetPassword(payload).pipe(
          map(r => AdministradoresActions.resetPasswordSuccess({ message: r.message })),
          catchError(({ error }) => of(AdministradoresActions.resetPasswordFailure({ message: error?.message, messages: error?.messages })))
        )
      )
    )
  );

  resetPasswordSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.resetPasswordSuccess),
      tap(({ message }) => this.toast.success(message ?? 'Contraseña actualizada'))
    ), { dispatch: false }
  );

  resetPasswordFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.resetPasswordFailure),
      tap(({ message, messages }) => {
        if (messages?.length) messages.forEach(m => this.toast.error(m ?? ''));
        else if (message) this.toast.error(message);
      })
    ), { dispatch: false }
  );

  activate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.activate),
      switchMap(({ id }) =>
        this.facade.activate(id).pipe(
          map(r => AdministradoresActions.activateSuccess({ message: r.message })),
          catchError(({ error }) => of(AdministradoresActions.activateFailure({ message: error?.message })))
        )
      )
    )
  );

  activateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.activateSuccess),
      tap(({ message }) => this.toast.success(message ?? 'Administrador activado')),
      map(() => AdministradoresActions.loadRequested())
    )
  );

  activateFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.activateFailure),
      tap(({ message }) => {
        if (message) this.toast.error(message);
      })
    ), { dispatch: false }
  );

  deactivate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.deactivate),
      switchMap(({ id }) =>
        this.facade.deactivate(id).pipe(
          map(r => AdministradoresActions.deactivateSuccess({ message: r.message })),
          catchError(({ error }) => of(AdministradoresActions.deactivateFailure({ message: error?.message })))
        )
      )
    )
  );

  deactivateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.deactivateSuccess),
      tap(({ message }) => this.toast.success(message ?? 'Administrador desactivado')),
      map(() => AdministradoresActions.loadRequested())
    )
  );

  deactivateFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.deactivateFailure),
      tap(({ message }) => {
        if (message) this.toast.error(message);
      })
    ), { dispatch: false }
  );

  getTipoSexo$ = createEffect(() =>
      this.actions$.pipe(
        ofType(AdministradoresActions.getTipoSexo),
        switchMap(() =>
          this.parametroService.getSubnivelesById('120').pipe(  // '40' SEXO
            map((categorias) => AdministradoresActions.getTipoSexoSuccess({ parametrosList: categorias })),
          ))
      ));

  changePassword$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.changePassword),
      switchMap(({ payload }) =>
        this.facade.changePassword(payload).pipe(
          map(r => AdministradoresActions.changePasswordSuccess({ message: r.message })),
          tap(({ message }) => console.log('Change Password Success Effect:', message)),
          catchError(({ error }) =>
            of(AdministradoresActions.changePasswordFailure({
              message: error?.message,
              messages: error?.messages
            }))
          )
        )
      )
    )
  );

  changePasswordSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.changePasswordSuccess),
      tap(({ message }) => this.toast.success(message ?? 'Contraseña actualizada')),
      tap(() => this.router.navigateByUrl('/perfil-cliente'))
    ), { dispatch: false }
  );

  changePasswordFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AdministradoresActions.changePasswordFailure),
      tap(({ message, messages }) => {
        if (messages?.length) messages.forEach(m => this.toast.error(m ?? ''));
        else if (message) this.toast.error(message);
      })
    ), { dispatch: false }
  );
}
