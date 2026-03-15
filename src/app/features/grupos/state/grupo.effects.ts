import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { ToastService } from '../../../core/services/toast.service';
import { GrupoFacade } from '../application/grupo.facade';
import { GruposActions } from './grupo.action';
import * as Sel from './grupo.selectors';
import { ParametrosService } from '../../../core/services/parametros.service';

@Injectable()
export class GruposEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private toast = inject(ToastService);
  private router = inject(Router);
  private facade = inject(GrupoFacade);
  private parametrosService = inject(ParametrosService);

  queryChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        GruposActions.init,
        GruposActions.refresh,
        GruposActions.changePage,
        GruposActions.changePageSize,
        GruposActions.changeSort,
        GruposActions.toggleIncludeInactive
      ),
      map(() => GruposActions.loadRequested())
    )
  );

  search$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GruposActions.changeSearch),
      debounceTime(300),
      distinctUntilChanged((a, b) => a.search === b.search),
      map(() => GruposActions.loadRequested())
    )
  );

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GruposActions.loadRequested),
      withLatestFrom(this.store.select(Sel.selectQueryForApi)),
      switchMap(([_, query]) =>
        this.facade.getAll(query).pipe(
          map(result => GruposActions.loadSucceeded({ data: result.results, total: result.totalItems ?? 0 })),
          catchError(error => of(GruposActions.loadFailed({ error: error?.message ?? 'Error' })))
        )
      )
    )
  );

  create$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GruposActions.create),
      switchMap(({ payload }) =>
        this.facade.create(payload).pipe(
          map(() => GruposActions.createSuccess({ message: 'Grupo creado exitosamente' })),
          catchError(({ error }) => of(GruposActions.createFailure({ message: error?.message, messages: error?.messages })))
        )
      )
    )
  );

  createSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GruposActions.createSuccess),
        tap(({ message }) => this.toast.success(message)),
        tap(() => this.router.navigateByUrl('negocios/grupos')),
        map(() => GruposActions.loadRequested())
      ),
    { dispatch: true }
  );

  createFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GruposActions.createFailure),
        tap(({ message }) => this.toast.error(message ?? '')),
        tap(({ messages }) => {
          messages?.forEach(msg => this.toast.error(msg ?? ''));
        })
      ),
    { dispatch: false }
  );

  update$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GruposActions.update),
      switchMap(({ id, payload }) =>
        this.facade.update(id, payload).pipe(
          map(() => GruposActions.updateSuccess({ message: 'Grupo actualizado exitosamente' })),
          catchError(({ error }) => of(GruposActions.updateFailure({ message: error?.message, messages: error?.messages })))
        )
      )
    )
  );

  updateSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GruposActions.updateSuccess),
        tap(({ message }) => this.toast.success(message)),
        tap(() => this.router.navigateByUrl('negocios/grupos')),
        map(() => GruposActions.loadRequested())
      ),
    { dispatch: true }
  );

  updateFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GruposActions.updateFailure),
        tap(({ message }) => this.toast.error(message ?? '')),
        tap(({ messages }) => {
          messages?.forEach(msg => this.toast.error(msg ?? ''));
        })
      ),
    { dispatch: false }
  );

  delete$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GruposActions.delete),
      switchMap(({ id }) =>
        this.facade.delete(id).pipe(
          map(() => GruposActions.deleteSuccess({ message: 'Grupo eliminado exitosamente' })),
          catchError(({ error }) => of(GruposActions.deleteFailure({ message: error?.message, messages: error?.messages })))
        )
      )
    )
  );

  deleteSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GruposActions.deleteSuccess),
      tap(({ message }) => this.toast.success(message)),
      map(() => GruposActions.loadRequested())
    )
  );

  deleteFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GruposActions.deleteFailure),
        tap(({ message }) => this.toast.error(message ?? '')),
        tap(({ messages }) => {
          messages?.forEach(msg => this.toast.error(msg ?? ''));
        })
      ),
    { dispatch: false }
  );

  loadOne$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GruposActions.getOne),
      switchMap(({ id }) =>
        this.facade.getOne(id).pipe(
          map(entity => GruposActions.getOneSuccess({ entity }))
        )
      )
    )
  );

  getTiposSeleccion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GruposActions.getTipoSeleccion),
      switchMap(() =>
        this.parametrosService.getSubnivelesById('150').pipe(
          map((parametros) => GruposActions.getTipoSeleccionSuccess({ parametrosList: parametros })),
          catchError((error) => of(GruposActions.getTipoSeleccionFailure({ error: error?.message ?? 'Error' })))
        )
      )
    )
  );
}
