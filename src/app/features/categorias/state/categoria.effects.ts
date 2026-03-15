import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { ToastService } from '../../../core/services/toast.service';
import { CategoriaFacade } from '../application/categoria.facade';
import { CategoriasActions } from './categoria.action';
import * as Sel from './categoria.selectors';

@Injectable()
export class CategoriasEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private toast = inject(ToastService);
  private router = inject(Router);
  private facade = inject(CategoriaFacade);

  queryChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        CategoriasActions.init,
        CategoriasActions.refresh,
        CategoriasActions.changePage,
        CategoriasActions.changePageSize,
        CategoriasActions.changeSort,
        CategoriasActions.toggleIncludeInactive
      ),
      map(() => CategoriasActions.loadRequested())
    )
  );

  search$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriasActions.changeSearch),
      debounceTime(300),
      distinctUntilChanged((a, b) => a.search === b.search),
      map(() => CategoriasActions.loadRequested())
    )
  );

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriasActions.loadRequested),
      withLatestFrom(this.store.select(Sel.selectQueryForApi)),
      switchMap(([_, query]) =>
        this.facade.getPagination(query).pipe(
          map(result => CategoriasActions.loadSucceeded({ data: result.results, total: result.totalItems ?? 0 })),
          catchError(error => of(CategoriasActions.loadFailed({ error: error?.message ?? 'Error' })))
        )
      )
    )
  );

  create$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriasActions.create),
      switchMap(({ formData }) =>
        this.facade.create(formData).pipe(
          map(response => CategoriasActions.createSuccess({ message: response.message })),
          catchError(({ error }) => of(CategoriasActions.createFailure({ message: error?.message, messages: error?.messages })))
        )
      )
    )
  );

  createSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CategoriasActions.createSuccess),
        tap(({ message }) => this.toast.success(message)),
        tap(() => this.router.navigateByUrl('/categorias')),
        map(() => CategoriasActions.loadRequested())
      ),
    { dispatch: true }
  );

  createFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CategoriasActions.createFailure),
        tap(({ message }) => this.toast.error(message ?? '')),
        tap(({ messages }) => {
          messages?.forEach(msg => this.toast.error(msg ?? ''));
        })
      ),
    { dispatch: false }
  );

  update$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriasActions.update),
      switchMap(({ formData }) =>
        this.facade.update(formData).pipe(
          map(response => CategoriasActions.updateSuccess({ message: response.message })),
          catchError(({ error }) => of(CategoriasActions.updateFailure({ message: error?.message, messages: error?.messages })))
        )
      )
    )
  );

  updateSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CategoriasActions.updateSuccess),
        tap(({ message }) => this.toast.success(message)),
        tap(() => this.router.navigateByUrl('/categorias')),
        map(() => CategoriasActions.loadRequested())
      ),
    { dispatch: true }
  );

  updateFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CategoriasActions.updateFailure),
        tap(({ message }) => this.toast.error(message ?? '')),
        tap(({ messages }) => {
          messages?.forEach(msg => this.toast.error(msg ?? ''));
        })
      ),
    { dispatch: false }
  );

  delete$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriasActions.delete),
      switchMap(({ id }) =>
        this.facade.delete(id).pipe(
          map(response => CategoriasActions.deleteSuccess({ message: response.message })),
          catchError(({ error }) => of(CategoriasActions.deleteFailure({ message: error?.message, messages: error?.messages })))
        )
      )
    )
  );

  deleteSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriasActions.deleteSuccess),
      tap(({ message }) => this.toast.success(message)),
      map(() => CategoriasActions.loadRequested())
    )
  );

  deleteFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CategoriasActions.deleteFailure),
        tap(({ message }) => this.toast.error(message ?? '')),
        tap(({ messages }) => {
          messages?.forEach(msg => this.toast.error(msg ?? ''));
        })
      ),
    { dispatch: false }
  );

  loadOne$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriasActions.getOne),
      switchMap(({ id }) =>
        this.facade.getById(id).pipe(
          map(entity => CategoriasActions.getOneSuccess({ entity }))
        )
      )
    )
  );
}
