import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, withLatestFrom } from 'rxjs';
import { ClienteFacade } from '../application/cliente.facade';
import { ClientesActions } from './clientes.action';
import * as Sel from './clientes.selectors';

@Injectable()
export class ClientesEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private facade = inject(ClienteFacade);

  // Trigger load when pagination/sort settings change
  queryChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        ClientesActions.init,
        ClientesActions.refresh,
        ClientesActions.changePage,
        ClientesActions.changePageSize,
        ClientesActions.changeSort
      ),
      map(() => ClientesActions.loadRequested())
    )
  );

  // Debounce search input
  search$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ClientesActions.changeSearch),
      debounceTime(300),
      distinctUntilChanged((a, b) => a.search === b.search),
      map(() => ClientesActions.loadRequested())
    )
  );

  // Request pagination data from backend
  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ClientesActions.loadRequested),
      withLatestFrom(this.store.select(Sel.selectQueryForApi)),
      switchMap(([_, query]) =>
        this.facade.getPagination(query).pipe(
          map(result =>
            ClientesActions.loadSucceeded({ data: result.results, total: result.totalItems ?? 0 })
          ),
          catchError(error =>
            of(ClientesActions.loadFailed({ error: error?.message ?? 'Error al cargar clientes' }))
          )
        )
      )
    )
  );
}
